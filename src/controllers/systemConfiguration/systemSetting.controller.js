// controllers/systemSettingController.js
import SystemSetting from "../../models/systemConfiguration/sysSettings.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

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
    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "create_system_setting");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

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
    try {
        const userId = request.user._id;
        const id =  request.params.id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "update_system_setting");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const setting = await SystemSetting.findById(id);
        if (!setting) return reply.code(404).send({ error: "Setting not found" });

        const safeUpdates = filterFields(request.body, settingAllowedFields);
        Object.assign(setting, safeUpdates, { updated_by: request.user._id });
        await setting.save();
        return reply.code(200).send(setting);
    } catch (err) {
        if (err.name === 'CastError') {
            return reply.code(400).send({ error: "Invalid setting ID format" });
        }
        request.log.error(err, "Failed to update system setting");
        return reply.code(500).send({ error: "Internal server error" });
    }
}
