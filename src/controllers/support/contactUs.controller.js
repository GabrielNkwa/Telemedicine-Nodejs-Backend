import ContactUs from "../../models/support/contactUs.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import fs from "fs";
import mongoose from "mongoose";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

// 🧑 User: Create support request
export const createSupportRequest = async (request, reply) => {
    try {
        const user = request.user;
        const userId = user._id;

        if (!user.is_email_verified) {
            return reply.code(400).send({ success: false, message: "Verify your email address first" });
        }
        if (!user.is_phone_verified) {
            return reply.code(400).send({ success: false, message: "Verify your phone number first" });
        }

        const { name, email, phone, subject, message, priority } = request.body;
        const missingFields = [
            !name && "name",
            !email && "email",
            !phone && "phone",
            !subject && "subject",
            !message && "message"
        ].filter(Boolean);

        if (missingFields.length > 0) {
            return reply.code(400).send({ success: false, message: "Missing required fields", missingFields });
        }

        let attachment = { url: null, publicId: null };
        if (request.file) {
            const { url, publicId } = await uploadToCloudinary(request.file.path);
            attachment = { url, publicId };
            try {
                await fs.promises.unlink(request.file.path);
            } catch (unlinkErr) {
                console.warn("Failed to delete temp file:", unlinkErr.message);
            }
        }

        const supportRequest = await ContactUs.create({
            name, email, phone, subject, priority,
            user_id: userId,
            attachment,
            status: "pending",
            metadata: {
                user_agent: request.headers["user-agent"],
                ip_address: request.ip || request.headers["x-real-ip"],
                referrer: request.headers["referer"] || null
            },
            response: [{ message, responded_at: new Date() }]
        });

        return reply.code(201).send({ success: true, message: "Support request created", data: supportRequest });

    } catch (error) {
        console.error("Create support request error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// 🧑 User: Get all their support requests with pagination, filter, search
export const getContactUs = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { search, status, priority, page = 1, limit = 10 } = request.query || {};

        const query = { user_id: userId };
        if (status) query.status = status;
        if (priority) query.priority = priority;

        if (search) {
            const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            query.$or = [{ subject: regex }, { message: regex }];
        }

        const currentPage = Math.max(1, parseInt(page, 10));
        const limitPerPage = Math.min(Math.max(1, parseInt(limit, 10)), 100);
        const skip = (currentPage - 1) * limitPerPage;

        const total = await ContactUs.countDocuments(query);
        const requests = await ContactUs.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitPerPage);

        return {
            success: true,
            data: requests,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total,
                totalPages: Math.ceil(total / limitPerPage),
                nextPage: currentPage * limitPerPage < total ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null
            }
        };

    } catch (error) {
        console.error("Get user contactUs error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// 🧑 User: Get a single support request by ID
export const getContactUsById = async (request, reply) => {
    try {
        const { id } = request.params;
        const userId = request.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return reply.code(400).send({ success: false, message: "Invalid ObjectId format" });
        }

        const requestData = await ContactUs.findOne({ _id: id, user_id: userId });
        if (!requestData) {
            return reply.code(404).send({ success: false, message: "Support request not found" });
        }

        return { success: true, data: requestData };

    } catch (error) {
        console.error("Get user contactUs by ID error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// 👩‍💼 Admin: Assign support staff
export const assignSupportStaff = async (request, reply) => {
    try {
        const { id } = request.params;
        const { staff_id } = request.body;
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "assign_support_staff");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        if (!mongoose.Types.ObjectId.isValid(staff_id)) {
            return reply.code(400).send({ success: false, message: "Invalid staff_id format" });
        }

        const supportRequest = await ContactUs.findByIdAndUpdate(
            id,
            { assigned_to: staff_id, status: "in_progress" },
            { new: true }
        );

        if (!supportRequest) return reply.code(404).send({ success: false, message: "Support request not found" });
        return { success: true, data: supportRequest };

    } catch (error) {
        console.error("Assign support staff error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// 👨‍💻 Support Staff/Admin: Get assigned requests with pagination, filter, search
export const getAssignedSupportRequests = async (request, reply) => {
    try {
        const { search, status, priority, page = 1, limit = 10 } = request.query || {};
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "view_assigned_support");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const query = {};
        if (check.admin.admin_level === "support_staff") query.assigned_to = check.admin._id;
        if (status) query.status = status;
        if (priority) query.priority = priority;

        if (search) {
            const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            query.$or = [{ subject: regex }, { message: regex }, { name: regex }, { email: regex }];
        }

        const currentPage = Math.max(1, parseInt(page, 10));
        const limitPerPage = Math.min(Math.max(1, parseInt(limit, 10)), 100);
        const skip = (currentPage - 1) * limitPerPage;

        const total = await ContactUs.countDocuments(query);
        const requests = await ContactUs.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitPerPage);

        return {
            success: true,
            data: requests,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total,
                totalPages: Math.ceil(total / limitPerPage),
                nextPage: currentPage * limitPerPage < total ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null
            }
        };

    } catch (error) {
        console.error("Get assigned support requests error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// 👨‍💻 Support Staff/Admin: Get assigned request by ID
export const getAssignedSupportById = async (request, reply) => {
  try {
    const { id } = request.params;
    const userId = request.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return reply.code(400).send({ success: false, message: "Invalid ObjectId format" });
    }

    const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "view_assigned_support");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const query = { _id: id };
    if (check.admin.admin_level === "support_staff") query.assigned_to = check.admin.user_id;

    const requestData = await ContactUs.findOne(query);
    if (!requestData) return reply.code(404).send({ success: false, message: "Support request not found" });

    return { success: true, data: requestData };

  } catch (error) {
    console.error("Get assigned support by ID error:", error);
    return reply.code(500).send({ success: false, message: "Internal Server Error" });
  }
};

// 👨‍💻 Support Staff/Admin: Update progress
export const updateSupportProgress = async (request, reply) => {
    try {
        const { id } = request.params;
        const { responseMessage } = request.body;
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "update_support_progress");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const query = { _id: id };
        if (check.admin.admin_level === "support_staff") query.assigned_to = check.admin._id;

        const updatedRequest = await ContactUs.findOneAndUpdate(
            query, {
                $push: {
                    response: {
                        message: responseMessage,
                        responded_at: new Date()
                    }
                }
            }, { new: true }
        );

        if (!updatedRequest) return reply.code(404).send({ success: false, message: "Support request not found" });
        return { success: true, data: updatedRequest };

    } catch (error) {
        console.error("Update support progress error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// 👩‍💼 Admin/Support Staff: Resolve support issue
export const resolveSupportIssue = async (request, reply) => {
    try {
        const { id } = request.params;
        const { resolution_notes } = request.body;
        const userId = request.user._id;

        // 🔒 Check permissions: super_admin, org_admin, support_staff
        const check = await checkAdminPermission(
            userId,
            ["super_admin", "org_admin", "support_staff"],
            "resolve_support"
        );
        if (!check.ok) {
            return reply.code(403).send({ success: false, message: check.message });
        }

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return reply.code(400).send({ success: false, message: "Invalid ObjectId format" });
        }

        // Ensure resolution notes are provided
        if (!resolution_notes) {
            return reply.code(400).send({
                success: false,
                message: "Resolution notes are required to resolve a support issue"
            });
        }

        // If support_staff, restrict to their assigned tickets
        const query = { _id: id };
        if (check.admin.admin_level === "support_staff") {
            query.assigned_to = check.admin._id;
        }

        const resolvedRequest = await ContactUs.findOneAndUpdate(
        query,
            {
                status: "resolved",
                resolution_notes,
                resolved_at: new Date()
            },
            { new: true }
        );

        if (!resolvedRequest) {
            return reply.code(404).send({ success: false, message: "Support request not found or not assigned to you" });
        }

        return {
            success: true,
            message: "Support issue resolved successfully",
            data: resolvedRequest
        };

    } catch (error) {
        console.error("Resolve support issue error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};