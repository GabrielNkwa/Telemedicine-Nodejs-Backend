import TaxConfig from "../../models/platform/tax.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

// Get current tax config
export const getTaxConfig = async (request, reply) => {
    try {
        const taxDoc = await TaxConfig.findOne({ is_active: true }).sort({ createdAt: -1 });
        if (!taxDoc) {
            return reply.status(404).send({ message: "No tax config found" });
        }
        return taxDoc;
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to fetch tax config", error });
    }
};

// Update tax config
export const updateTaxConfig = async (request, reply) => {
    try {
        const { newRate } = request.body;
        const userId = request.user?._id;

        const check = await checkAdminPermission(userId, ["super_admin"], "update_tax_config");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        let taxDoc = await TaxConfig.findOne({ is_active: true }).sort({ createdAt: -1 });
        if (!taxDoc) {
            taxDoc = await TaxConfig.create({ vat_percentage: newRate });
            return reply.status(201).send({ message: "Tax config created", tax: taxDoc });
        }

        taxDoc.vat_percentage = newRate;
        await taxDoc.save();

        return reply.status(200).send({ message: "Tax config updated", tax: taxDoc });
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ message: "Failed to update tax config", error });
    }
};
