import OrgPermission from "../../models/organizations/orgPermission.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js"

// GET org permissions
export const getOrgPermissions = async (request, reply) => {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId });
        
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("view_org_permissions")) {
            return reply.code(403).send({ error: "You are not authorized to view org permissions." });
        }
        const permissions = await OrgPermission.find();
        return permissions;
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal Server Error" });
    }
};

// CREATE a new org permission
export const createPermission = async (request, reply) => {
  try {
    const { key, description } = request.body;
    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("create_org_permissions")) {
        return reply.code(403).send({ error: "You are not authorized to create org permissions." });
    }

    if (!key) {
      return reply.code(400).send({ error: "Permission key is required" });
    }

    const exists = await OrgPermission.findOne({ key });
    if (exists) {
      return reply.code(409).send({ error: "Permission already exists" });
    }

    const permission = new OrgPermission({ key, description });
    await permission.save();

    reply.code(201).send({ message: "Permission created", permission });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// UPDATE existing org permission
export const updatePermission = async (request, reply) => {
  try {
    const { id } = request.params;
    const { key, description } = request.body;

    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("update_org_permissions")) {
        return reply.code(403).send({ error: "You are not authorized to update org permissions." });
    }

    const updated = await OrgPermission.findByIdAndUpdate(
      id,
      { key, description },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return reply.code(404).send({ error: "Permission not found" });
    }

    reply.send({ message: "Permission updated", permission: updated });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// delete org permissions
export const deletePermission = async (request, reply) => {
  try {
    const { id } = request.params;

    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("delete_org_permissions")) {
        return reply.code(403).send({ error: "You are not authorized to delete org permissions." });
    }

    const deleted = await OrgPermission.findByIdAndDelete(id);

    if (!deleted) {
      return reply.code(404).send({ error: "Permission not found" });
    }

    reply.send({ message: "Permission deleted", permission: deleted });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// import Organization from "../../models/organizations/organization.model.js";
// import OrganizationMember from "../../models/organizations/orgMember.model.js";

// export const deletePermission = async (request, reply) => {
//     try {
//         const { id, org_id } = request.params;
//         const userId = request.user._id;

//         const org_owner = await Organization.findOne({ _id: org_id, created_by: userId });
//         const org_member = await OrganizationMember.findOne({
//             organization_id: org_id,
//             user_id: userId
//         });

//         if (!org_owner) {
//             if (!org_member || !org_member.permissions.includes("delete_org_permissions")) {
//                 return reply.code(403).send({ error: "You are not authorized to delete org permissions." });
//             }
//         }

//         const deleted = await OrgPermission.findOneAndDelete({ _id: id, org_id });

//         if (!deleted) {
//             return reply.code(404).send({ error: "Permission not found" });
//         }

//         reply.send({ message: "Permission deleted", permission: deleted });
//     } catch (err) {
//         request.log.error(err);
//         reply.code(500).send({ error: "Internal Server Error" });
//     }
// };


