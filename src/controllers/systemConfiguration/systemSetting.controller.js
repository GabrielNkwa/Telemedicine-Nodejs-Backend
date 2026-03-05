// controllers/systemSettingController.js
import SystemSetting from "../../models/systemConfiguration/sysSettings.model.js";
import UserRole from "../../models/users/userRole.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

const settingAllowedFields = [
    "setting_key",
    "setting_value",
    "setting_type",
    "setting_category",
    "description",
    "is_public"
];

function filterFields(body, allowedFields) {
    const safeData = {};
    for (const field of allowedFields) {
        if (body[field] !== undefined) safeData[field] = body[field];
    }
    return safeData;
}

// Create setting (admin only)
export async function createSystemSetting(request, reply) {
    const role = await UserRole.findOne({ user_id: request.user._id });
    if (!role || role.role_type !== "admin") {
        return reply.code(403).send({ error: "Only admins can create system settings" });
    }

    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("create_system_setting")) {
        return reply.code(403).send({ error: "You are not authorized to create system settings." });
    }

    const safeData = filterFields(request.body, settingAllowedFields);
    const setting = new SystemSetting({
        ...safeData,
        updated_by: request.user._id
    });
    await setting.save();
    return reply.code(201).send(setting);
}

// Update setting (admin only)
export async function updateSystemSetting(request, reply) {
    const role = await UserRole.findOne({ user_id: request.user._id });
    if (!role || role.role_type !== "admin") {
        return reply.code(403).send({ error: "Only admins can update system settings" });
    }

    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("update_system_setting")) {
        return reply.code(403).send({ error: "You are not authorized to update system settings." });
    }

    const setting = await SystemSetting.findOne({ setting_id: request.params.id });
    if (!setting) return reply.code(404).send({ error: "Setting not found" });

    const safeUpdates = filterFields(request.body, settingAllowedFields);
    Object.assign(setting, safeUpdates, { updated_by: request.user._id });
    await setting.save();
    return reply.code(200).send(setting);
}
