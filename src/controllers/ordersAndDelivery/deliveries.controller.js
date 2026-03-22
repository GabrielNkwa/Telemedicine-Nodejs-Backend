import Delivery from "../../models/ordersAndDelivery/deliveries.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import fs from "fs";

// Get deliveries for a user
export const getUserDeliveries = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { status } = request.query;

        const filter = { customer_id: userId };
        if (status) filter.delivery_status = status;

        const deliveries = await Delivery.find(filter).sort({ createdAt: -1 });
        return reply.code(200).send(deliveries);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to fetch user deliveries", error });
    }
};

// Update delivery (user can only confirm proof/signature)
export const updateUserDelivery = async (request, reply) => {
    try {
        const { deliveryId } = request.params;
        const userId = request.user._id;

        const updates = {};

        // Handle recipient signature upload
        if (request.file) {
            const { url, publicId } = await uploadToCloudinary(request.file.path);
            updates.recipient_signature_url = { url, publicId };
            fs.unlinkSync(request.file.path);
        }

        if (request.body.delivery_notes) {
            updates.delivery_notes = request.body.delivery_notes;
        }

        const delivery = await Delivery.findOneAndUpdate(
            { _id: deliveryId, customer_id: userId },
            updates,
            { new: true }
        );

        if (!delivery) {
            return reply.code(404).send({ message: "Delivery not found" });
        }

        return reply.code(200).send({ message: "Delivery updated", delivery });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to update delivery", error });
    }
};

// Get deliveries for an organization
export const getOrganizationDeliveries = async (request, reply) => {
    try {
        const userId = request.user._id;
        const organization_id = request.organization_id;
        const { status, page = 1, limit = 10 } = request.query;

        // Permission check
        const [org_owner, org_member] = await Promise.all([
            Organization.findOne({ _id: organization_id, created_by: userId }),
            OrganizationMember.findOne({ organization_id, user_id: userId, status: "active" })
        ]);

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("view_org_deliveries")) {
                return reply.code(403).send({ error: "Not authorized to view deliveries." });
            }
        }

        const filter = { pharmacy_id: organization_id };
        if (status) filter.delivery_status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const deliveries = await Delivery.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Delivery.countDocuments(filter);

        return reply.code(200).send({
            deliveries,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to fetch organization deliveries", error });
    }
};

// Update delivery (organization only)
export const updateOrganizationDelivery = async (request, reply) => {
    try {
        const { deliveryId } = request.params;
        const userId = request.user._id;
        const organization_id = request.organization_id;

        // Whitelist fields
        const allowedFields = [
            "delivery_status", 
            "courier_name", 
            "courier_phone", 
            "vehicle_type", 
            "vehicle_number", 
            "delivery_notes", 
            "failed_reason"
        ];
        
        const updates = {};
        for (const field of allowedFields) {
            if (request.body[field] !== undefined) {
                updates[field] = request.body[field];
            }
        }

        // Handle proof photo upload
        if (request.file) {
            const { url, publicId } = await uploadToCloudinary(request.file.path);
            updates.delivery_proof_photo_url = { url, publicId };
            fs.unlinkSync(request.file.path);
        }

        const [org_owner, org_member] = await Promise.all([
            Organization.findOne({ _id: organization_id, created_by: userId }),
            OrganizationMember.findOne({ organization_id, user_id: userId, status: "active" })
        ]);

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("update_deliveries")) {
                return reply.code(403).send({ error: "Not authorized to update deliveries." });
            }
        }

        const delivery = await Delivery.findOneAndUpdate(
            { _id: deliveryId, pharmacy_id: organization_id },
            updates,
            { new: true }
        );

        if (!delivery) {
            return reply.code(404).send({ message: "Delivery not found" });
        }

        return reply.code(200).send({ message: "Delivery updated", delivery });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to update delivery", error });
  }
};
