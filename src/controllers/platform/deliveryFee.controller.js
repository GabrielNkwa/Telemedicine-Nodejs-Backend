import DeliveryFee from "../../models/platform/deliveryFee.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

/**
 * Get current delivery fee
 */
export const getDeliveryFee = async (request, reply) => {
    try {
        const feeDoc = await DeliveryFee.findOne({ is_active: true }).sort({ createdAt: -1 });
        if (!feeDoc) {
            return reply.status(404).send({ message: "No delivery fee found" });
        }
        return feeDoc;
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to fetch delivery fee", error });
    }
};

/**
 * Update delivery fee
 */
export const updateDeliveryFee = async (request, reply) => {
    try {
        const { newFee } = request.body;
        const userId = request.user?._id;

        const check = await checkAdminPermission(userId, ["super_admin"], "update_delivery_fee");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        let feeDoc = await DeliveryFee.findOne({ is_active: true }).sort({ createdAt: -1 });
        if (!feeDoc) {
            feeDoc = await DeliveryFee.create({ amount: newFee, currency: "USD" });
            return reply.status(201).send({ message: "Delivery fee created", fee: feeDoc });
        }

        feeDoc.amount = newFee;
        await feeDoc.save();

        return reply.status(200).send({ message: "Delivery fee updated", fee: feeDoc });
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to update delivery fee", error });
    }
};
