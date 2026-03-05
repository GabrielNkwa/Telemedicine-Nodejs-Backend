// controllers/featureFlagController.js
import FeatureFlag from "../../models/systemConfiguration/featureFlags.model.js"
import UserRole from "../../models/users/userRole.model.js"
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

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
        const admin = await AdminProfile.findOne({ user_id: userId });

        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }
    
        if (!admin.permissions.includes("create_feature_flag")) {
            return reply.code(403).send({ error: "You are not authorized to create feature flag." });
        }
        const role = await UserRole.findOne({ user_id: request.user._id });
        if (!role || role.role_type !== "admin") {
            return reply.code(403).send({ error: "Only admins can create feature flags" });
        }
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
        const role = await UserRole.findOne({ user_id: request.user._id });

        if (!role || role.role_type !== "admin") {
            return reply.code(403).send({ error: "Only admins can update feature flags" });
        }

        const admin = await AdminProfile.findOne({ user_id: userId });

        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }
    
        if (!admin.permissions.includes("update_feature_flag")) {
            return reply.code(403).send({ error: "You are not authorized to update feature flag." });
        }
        
        const flag = await FeatureFlag.findOne({ flag_id: request.params.id });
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