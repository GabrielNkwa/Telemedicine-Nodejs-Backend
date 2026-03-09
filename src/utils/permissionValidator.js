import AdminPermission from "../models/admin/adminPerm.model.js";

export async function validatePermissions(permissions) {
  if (!Array.isArray(permissions)) {
    throw new Error("permissions must be an array");
  }

  const validKeys = await AdminPermission.find().distinct("key");
  const invalid = permissions.filter(p => !validKeys.includes(p));

  if (invalid.length) {
    throw new Error(`Invalid permissions: ${invalid.join(", ")}`);
  }

  return true;
}
