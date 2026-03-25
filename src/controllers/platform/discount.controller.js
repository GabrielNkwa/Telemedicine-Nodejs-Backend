import Discount from "../../models/platform/discount.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

/**
 * Get active discount by code
 */
export const getDiscountByCode = async (request, reply) => {
    try {
        const { code } = request.params;
        const discountDoc = await Discount.findOne({ code, is_active: true });
        
        if (!discountDoc) {
            return reply.status(404).send({ message: "Discount not found or inactive" });
        }
        return discountDoc;
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to fetch discount", error });
    }
};

/**
 * Create or update discount
 */
export const upsertDiscount = async (request, reply) => {
    try {
        const { code, description, discount_type, value, start_date, end_date } = request.body;
        const userId = request.user?._id;

        const check = await checkAdminPermission(userId, ["super_admin"], "manage_discounts");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });
        
        let discountDoc = await Discount.findOne({ code });
        if (!discountDoc) {
            discountDoc = await Discount.create({
                code,
                description,
                discount_type,
                value,
                start_date,
                end_date,
                is_active: true,
            });
            return reply.status(201).send({ message: "Discount created", discount: discountDoc });
        }

        discountDoc.description = description || discountDoc.description;
        discountDoc.discount_type = discount_type || discountDoc.discount_type;
        discountDoc.value = value || discountDoc.value;
        discountDoc.start_date = start_date || discountDoc.start_date;
        discountDoc.end_date = end_date || discountDoc.end_date;
        discountDoc.is_active = true;

        await discountDoc.save();

        return reply.status(200).send({ message: "Discount updated", discount: discountDoc });
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to upsert discount", error });
    }
};

/**
 * Deactivate discount
 */
export const deactivateDiscount = async (request, reply) => {
    try {
        const { code } = request.params;
        const userId = request.user?._id;

        const check = await checkAdminPermission(userId, ["super_admin"], "manage_discounts");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const discountDoc = await Discount.findOne({ code });
        if (!discountDoc) {
            return reply.status(404).send({ message: "Discount not found" });
        }

        discountDoc.is_active = false;
        await discountDoc.save();

        return reply.status(200).send({ message: "Discount deactivated", discount: discountDoc });
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to deactivate discount", error });
    }
};
