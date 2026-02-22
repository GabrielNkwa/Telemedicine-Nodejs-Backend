// controllers/systemSettingController.js
import SystemSetting from "../../models/systemConfiguration/sysSettings.model.js";
import UserRole from "../../models/users/userRole.model.js";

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
export async function createSystemSetting(req, reply) {
    const role = await UserRole.findOne({ user_id: req.user._id });
    if (!role || role.role_type !== "admin") {
        return reply.code(403).send({ error: "Only admins can create system settings" });
    }
    const safeData = filterFields(req.body, settingAllowedFields);
    const setting = new SystemSetting({
        ...safeData,
        updated_by: req.user._id
    });
    await setting.save();
    return reply.code(201).send(setting);
}

// Update setting (admin only)
export async function updateSystemSetting(req, reply) {
    const role = await UserRole.findOne({ user_id: req.user._id });
    if (!role || role.role_type !== "admin") {
        return reply.code(403).send({ error: "Only admins can update system settings" });
    }
    const setting = await SystemSetting.findOne({ setting_id: req.params.id });
    if (!setting) return reply.code(404).send({ error: "Setting not found" });

    const safeUpdates = filterFields(req.body, settingAllowedFields);
    Object.assign(setting, safeUpdates, { updated_by: req.user._id });
    await setting.save();
    return reply.code(200).send(setting);
}
