// controllers/featureFlagController.js
import FeatureFlag from "../../models/systemConfiguration/featureFlags.model.js"
import UserRole from "../../models/users/userRole.model.js"
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

const flagAllowedFields = [
    "flag_name",
    "description",
    "is_enabled",
    "enabled_for_users",
    "enabled_for_organizations",
    "enabled_percentage"
];

function filterFields(body, allowedFields) {
    const safeData = {};
    for (const field of allowedFields) {
        if (body[field] !== undefined) safeData[field] = body[field];
    }
    return safeData;
}

// Create flag (admin only)
export async function createFeatureFlag(request, reply) {
    try {
        const userId = request.user._id;
        
        const check = await checkAdminPermission(userId, ["super_admin"], "create_feature_flag");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const safeData = filterFields(request.body, flagAllowedFields);
        const flag = new FeatureFlag(safeData);
        await flag.save();
        return reply.code(201).send(flag);
    } catch (error) {
        request.log.error(error, "Failed to create feature flag");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update flag (admin only)
export async function updateFeatureFlag(request, reply) {
    try {
        const userId = request.user._id;
        const id = request.params.id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "update_feature_flag");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });
        
        const flag = await FeatureFlag.findById(id);
        if (!flag) return reply.code(404).send({ error: "Flag not found" });
 
        const safeUpdates = filterFields(request.body, flagAllowedFields);
        Object.assign(flag, safeUpdates);
        await flag.save();
        return reply.code(200).send(flag);
    } catch (error) {
        request.log.error(error, "Failed to update feature flag");
        return reply.code(500).send({ error: "Internal server error" });
    }
}