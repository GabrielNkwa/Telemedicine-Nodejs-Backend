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


