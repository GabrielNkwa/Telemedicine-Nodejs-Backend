import OrgDeliveryFee from "../../models/organizations/orgDeliveryFee.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";

/**
 * Get current delivery fee for an organization
 */
export const getOrgDeliveryFee = async (request, reply) => {
    try {
        const orgId = request.params.organization_id;

        const feeDoc = await OrgDeliveryFee.findOne({
            organization_id: orgId,
            is_active: true
        }).sort({ createdAt: -1 });

        if (!feeDoc) {
            return reply.code(404).send({ success: false, message: "No delivery fee found for this organization" });
        }

        return reply.code(200).send({ success: true, message: "Delivery fee retrieved", data: feeDoc });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ success: false, message: "Failed to fetch organization delivery fee" });
    }
};

/**
 * Create delivery fee for an organization
 */
export const createOrgDeliveryFee = async (request, reply) => {
    try {
        const orgId = request.params.organization_id;
        const { newFee } = request.body;
        const userId = request.user._id;

        // 🔹 Authorization check
        const org_owner = await Organization.findOne({
            _id: orgId,
            created_by: userId
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: orgId,
            user_id: userId,
            status: "active",
        });

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("update_delivery_fee")) {
                return reply.code(403).send({ 
                    success: false, 
                    message: "Authorization failed. You are not authorized to create delivery fee for this organization."
                });
            }
        }

        // 🔹 Check if fee already exists
        const existingFee = await OrgDeliveryFee.findOne({
            organization_id: orgId,
            is_active: true
        });

        if (existingFee) {
            return reply.code(400).send({ success: false, message: "Delivery fee already exists. Use update instead." });
        }

        const feeDoc = await OrgDeliveryFee.create({
            organization_id: orgId,
            amount: newFee,
            currency: "NGN"
        });

        return reply.code(201).send({ success: true, message: "Organization delivery fee created", data: feeDoc });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ success: false, message: "Failed to create organization delivery fee" });
    }
};

/**
 * Update delivery fee for an organization
 */
export const updateOrgDeliveryFee = async (request, reply) => {
    try {
        const orgId = request.params.organization_id;
        const { newFee } = request.body;
        const userId = request.user._id;

        // 🔹 Authorization check
        const org_owner = await Organization.findOne({
            _id: orgId,
            created_by: userId
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: orgId,
            user_id: userId,
            status: "active",
        });

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("update_delivery_fee")) {
                return reply.code(403).send({ 
                    success: false, 
                    message: "Authorization failed. You are not authorized to update delivery fee for this organization."
                });
            }
        }

        // 🔹 Find existing fee
        const feeDoc = await OrgDeliveryFee.findOne({
            organization_id: orgId,
            is_active: true
        }).sort({ createdAt: -1 });

        if (!feeDoc) {
            return reply.code(404).send({ success: false, message: "No active delivery fee found. Use create instead." });
        }

        feeDoc.amount = newFee;
        await feeDoc.save();

        return reply.code(200).send({ success: true, message: "Organization delivery fee updated", data: feeDoc });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ success: false, message: "Failed to update organization delivery fee" });
    }
};

/**
 * Deactivate delivery fee for an organization
 */
export const deactivateOrgDeliveryFee = async (request, reply) => {
    try {
        const orgId = request.params.organization_id;
        const userId = request.user._id;

        // 🔹 Authorization check
        const org_owner = await Organization.findOne({
            _id: orgId,
            created_by: userId
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: orgId,
            user_id: userId,
            status: "active",
        });

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("update_delivery_fee")) {
                return reply.code(403).send({ 
                    success: false, 
                    message: "Authorization failed. You are not authorized to deactivate delivery fee for this organization."
                });
            }
        }

        const feeDoc = await OrgDeliveryFee.findOne({
            organization_id: orgId,
            is_active: true
        }).sort({ createdAt: -1 });

        if (!feeDoc) {
            return reply.code(404).send({ success: false, message: "No active delivery fee found for this organization" });
        }

        feeDoc.is_active = false;
        await feeDoc.save();

        return reply.code(200).send({ success: true, message: "Organization delivery fee deactivated", data: feeDoc });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ success: false, message: "Failed to deactivate organization delivery fee" });
    }
};
