// controllers/emailController.js
import fs from "fs";
import path from "path";
import Handlebars from "handlebars";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import UserProfile from "../../models/users/userProfile.model.js";
import UserRole from "../../models/users/userRole.model.js";
import { emailQueue, isEmailQueueReady } from "../../jobs/emailQueue.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import EmailLog from "../../models/email/emailLog.model.js";
import User from "../../models/users/user.model.js";

// Load template once at startup
const compiledTemplate = fs.readFileSync(
  path.resolve("src/mails/customTemplate.html"),
  "utf8"
);

const exampleTestData = {
    "roleType": "doctor",
    "adminLevel": null,
    "subject": "Important Update for Doctors",
    "templateData": {
        "userName": "Dr. John",
        "message": "We are rolling out new telemedicine features next week. Please check your dashboard for details.",
        "extraInfo": "<ul><li>Improved scheduling</li><li>Better patient records</li></ul>"
    },
    "image_url": {
        "url": "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        "publicId": "sample_public_id"
    }
};

export const getTargetEmails = async ({ roleType, adminLevel }) => {
    let recipients = [];

    if (roleType === "all") {
        // Fetch all users directly
        const users = await User.find({ account_status: "active" }, "email profile");
        recipients = users.map(u => ({
            email: u.email,
            user_id: u._id,
            role_type: "all"
        }));
    } else if (roleType === "admin") {
        // If admin is selected, filter by adminLevel if provided
        const admins = await AdminProfile.find(
            adminLevel ? { admin_level: adminLevel } : {}
        ).populate({
            path: "user_id", 
            match: { account_status: "active" },
            select: "email profile"
        });

        recipients = admins
            .filter(a => a.user_id != null)
            .map(a => ({
                email: a.user_id.email,
                user_id: a.user_id._id,
                role_type: "admin",
                admin_level: a.admin_level
            }));
    } else {
        // Otherwise, filter by user role
        const roles = await UserRole.find(
            roleType ? { role_type: roleType } : {}
        ).populate({
            path: "user_id",
            match: { account_status: "active" }, 
            select: "email profile"
        });

        recipients = roles
            .filter(r => r.user_id != null)
            .map(r => ({
                email: r.user_id.email,
                user_id: r.user_id._id,
                role_type: r.role_type
            }));
    }

    return recipients;
};

export const sendBulkEmail = async (request, reply) => {
    try {
        // Check if email queue is ready
        if (!isEmailQueueReady || !emailQueue) {
            return reply.code(503).send({ 
                error: "Email service is currently unavailable. Please try again later." 
            });
        }

        const { roleType, adminLevel, subject } = request.body;
        const userId = request.user._id;
        let templateData;
        try {
            templateData = JSON.parse(request.body.templateData || "{}");
        } catch (parseErr) {
            return reply.code(400).send({ error: "Invalid JSON in templateData" });
        }

        // Ensure sender is an admin
        const adminProfile = await AdminProfile.findOne({ user_id: userId });
        if (!adminProfile) {
        return reply.code(403).send({ error: "Unauthorized: Not an admin" });
        }

        // Only super_admin and org_admin can send bulk emails
        if (!["super_admin", "org_admin"].includes(adminProfile.admin_level)) {
            return reply.code(403).send({ error: "Unauthorized: Insufficient privileges" });
        }

        // Check explicit permission flag
        if (!adminProfile.permissions?.includes("send_emails")) {
            return reply.code(403).send({ error: "You are not authorized to send emails." });
        }

        // Handle file upload if present
        let image_url = { url: "", publicId: "" };
        if (request.file) {
            const uploadResult = await uploadToCloudinary(request.file.path);
            image_url = uploadResult;
        }

        // Get recipients (roleType can be "all", "admin", or any user role)
        const recipients = await getTargetEmails({ roleType, adminLevel });

        // Batch fetch all user profiles
        const userIds = recipients.map(r => r.user_id).filter(Boolean);
        const users = await User.find({ _id: { $in: userIds } }).populate("profile");
        const userMap = new Map(users.map(u => [u._id.toString(), u]));

        const templateSource = compiledTemplate;
        const template = Handlebars.compile(templateSource);

        const recipientEmails = [];

        for (const recipient of recipients) {
            // Personalize with user profile
            const user = userMap.get(recipient.user_id?.toString());
            if (!user) {
                request.log.warn("User not found for recipient");
                continue;
            }
            const firstName = user.profile?.first_name || "";
            const lastName = user.profile?.last_name || "";
            const userName = `${firstName} ${lastName}`.trim() || "User";

            const html = template({
                ...templateData,
                userName,
                imageUrl: image_url.url
            });

            await emailQueue.add("sendEmail", {
                to: recipient.email,
                subject,
                html
            });

            recipientEmails.push(recipient.email);
        }

        // Save log
        await EmailLog.create({
            sender_id: userId,
            subject,
            roleType,
            adminLevel,
            recipients: recipientEmails,
            templateData,
            image_url
        });

        return reply.code(200).send({ success: true, message: "Emails queued successfully" });
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Failed to queue emails" });
    }
};

export const sendEmailToUsers = async (request, reply) => {
    try {
        // Check if email queue is ready
        if (!isEmailQueueReady || !emailQueue) {
            return reply.code(503).send({ 
                error: "Email service is currently unavailable. Please try again later." 
            });
        }

        const { subject } = request.body;
        const senderId = request.user._id;

        // Parse templateData safely
        let templateData;
        try {
            templateData = JSON.parse(request.body.templateData || "{}");
        } catch (parseErr) {
            return reply.code(400).send({ error: "Invalid JSON in templateData" });
        }

        // Parse userIds safely (always sent as JSON string like ["id1","id2"])
        let ids;
        try {
            ids = JSON.parse(request.body.userIds || "[]");
            if (!Array.isArray(ids)) {
                return reply.code(400).send({ error: "userIds must be an array" });
            }
        } catch (parseErr) {
            return reply.code(400).send({ error: "Invalid JSON in userIds" });
        }

        // Ensure sender is an admin
        const adminProfile = await AdminProfile.findOne({ user_id: senderId });
        if (!adminProfile) {
            return reply.code(403).send({ error: "Unauthorized: Not an admin" });
        }

        // Only super_admin and org_admin can send emails
        if (!["super_admin", "org_admin"].includes(adminProfile.admin_level)) {
            return reply.code(403).send({ error: "Unauthorized: Insufficient privileges" });
        }

        // Check explicit permission flag
        if (!adminProfile.permissions?.includes("send_emails")) {
            return reply.code(403).send({ error: "You are not authorized to send emails." });
        }

        // Handle file upload if present
        let image_url = { url: "", publicId: "" };
        if (request.file) {
            const uploadResult = await uploadToCloudinary(request.file.path);
            image_url = uploadResult;
        }

        // Fetch users by ID
        const users = await User.find({ _id: { $in: ids } }).populate("profile");

        const templateSource = compiledTemplate;
        const template = Handlebars.compile(templateSource);

        const recipientEmails = [];

        for (const user of users) {
            if (!user.email) {
                request.log.warn(`Skipping user ${user._id}: no email address`);
                continue;
            }
            const firstName = user.profile?.first_name || "";
            const lastName = user.profile?.last_name || "";
            const userName = `${firstName} ${lastName}`.trim() || "User";

            const html = template({
                ...templateData,
                userName,
                imageUrl: image_url.url
            });

            await emailQueue.add("sendEmail", {
                to: user.email,
                subject,
                html
            });

            recipientEmails.push(user.email);
        }

        // Save log
        await EmailLog.create({
            sender_id: senderId,
            subject,
            recipients: recipientEmails,
            templateData,
            image_url
        });

        return reply.code(200).send({ success: true, message: "Emails queued successfully" });
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Failed to queue emails" });
    }
};
