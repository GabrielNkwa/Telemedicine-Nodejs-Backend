import OrgPermission from "../models/organizations/orgPermission.model.js";

export async function validateOrgPermissions(permissions) {
  if (!Array.isArray(permissions)) {
    throw new Error("permissions must be an array");
  }

  const validKeys = await OrgPermission.find().distinct("key");
  const invalid = permissions.filter(p => !validKeys.includes(p));

  if (invalid.length) {
    throw new Error(`Invalid permissions: ${invalid.join(", ")}`);
  }

  return true;
}
