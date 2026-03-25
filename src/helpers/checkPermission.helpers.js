// 🔒 Utility: Check admin permissions
import AdminProfile from "../models/userProfiles/adminProfile.model.js";

export const checkAdminPermission = async (userId, allowedLevels, requiredPermission) => {
    const admin = await AdminProfile.findOne({ user_id: userId });
    if (!admin) return { ok: false, message: "Admin profile required" };
    if (!allowedLevels.includes(admin.admin_level)) {
        return { ok: false, message: `Only ${allowedLevels.join(", ")} can perform this action.` };
    }
    if (!admin.permissions.includes(requiredPermission)) {
        return { ok: false, message: "You are not authorized to perform this action." };
    }
    return { ok: true, admin };
};
