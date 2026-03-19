import PlatformFee from "../../models/platform/platformFee.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js"

/**
 * Get the current platform fee
 */
export const getPlatformFee = async (request, reply) => {
    try {
        const feeDoc = await PlatformFee.findOne().sort({ createdAt: -1 });
        if (!feeDoc) {
            return reply.status(404).send({ message: "No platform fee found" });
        }
        return feeDoc;
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to fetch platform fee", error });
    }
};

/**
 * Update the platform fee and log history
 */
export const updatePlatformFee = async (request, reply) => {
    try {
        const { newFee, reason } = request.body;
        const userId = request.user?._id; // from auth middleware
                
        const admin = await AdminProfile.findOne({ user_id: userId });
                
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("update_platform_fee")) {
            return reply.code(403).send({ error: "You are not authorized to update platform fee." });
        }

        let feeDoc = await PlatformFee.findOne().sort({ createdAt: -1 });

        if (!feeDoc) {
            // First record creation
            feeDoc = await PlatformFee.create({
                current_fee_percentage: newFee,
                effective_from: Date.now(),
                history: []
            });
            return reply.status(201).send({ message: "Platform fee created", fee: feeDoc });
        }

        // Push history entry
        feeDoc.history.push({
            old_value: feeDoc.current_fee_percentage,
            new_value: newFee,
            changed_at: Date.now(),
            changed_by: userId || null,
            reason: reason || null
        });

        // Update current fee
        feeDoc.current_fee_percentage = newFee;
        feeDoc.effective_from = Date.now();

        await feeDoc.save();

        return reply.status(200).send({ message: "Platform fee updated", fee: feeDoc });
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to update platform fee", error });
    }
};
