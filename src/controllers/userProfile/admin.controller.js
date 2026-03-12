import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import { validatePermissions } from "../../utils/permissionValidator.js"

// Create admin profile
export async function createAdminProfile(request, reply) {
  try {
    const user_id = request.user._id;
    const { organization_id } = request.body;

    // Required field validation
    if (!user_id) {
      return reply.code(400).send({ error: "Missing required fields" });
    }

    const newProfile = new AdminProfile({
      user_id,
      organization_id,
    });

    const savedProfile = await newProfile.save();
    return reply.code(201).send(savedProfile);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get all verified admin profiles
export async function getAdminsProfile(request, reply) {
  try {
    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("view_admin_profile")) {
        return reply.code(403).send({ error: "You are not authorized to view admins profile." });
    }

    const profiles = await AdminProfile.find();
    return profiles ?? [];
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get admin profile by user_id
export async function getAdminProfile(request, reply) {
  try {
    const adminUserId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: adminUserId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("view_admin_profile")) {
        return reply.code(403).send({ error: "You are not authorized to view admins profile." });
    }

    const { userId } = request.params;
    const profile = await AdminProfile.findOne({ user_id: userId });

    if (!profile) {
      return reply.code(404).send({ error: "Admin profile not found" });
    }

    return profile;
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Update admin profile (safe fields only)
export async function updateAdminProfile(request, reply) {
  try {
    const { user_id } = request.params;

    const allowedUpdates = ["organization_id"];

    const updates = {};
    for (const key of allowedUpdates) {
      if (request.body[key] !== undefined) {
        updates[key] = request.body[key];
      }
    }

    updates.updated_at = Date.now();

    const updatedProfile = await AdminProfile.findOneAndUpdate({ user_id }, updates, { new: true });

    if (!updatedProfile) {
      return reply.code(404).send({ error: "Admin profile not found" });
    }

    return reply.send(updatedProfile);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Verify admin credentials (restricted to super_admins)
export async function verifyAdminProfile(request, reply) {
  try {
    const userId = request.user._id;
    const { permissions, admin_level } = request.body;
    const { user_id } = request.params;

    if (!permissions || !admin_level) {
      return reply.code(403).send({ error: "Missing required fields" })
    }

    const admin = await AdminProfile.findOne({ user_id: userId });
    if (!admin) {
      return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("verify_admin_profile")) {
      return reply.code(403).send({ error: "You are not authorized to verify admins profile." });
    }

    if (!admin_level || !user_id) {
      return reply.code(400).send({ error: "Missing required fields" });
    }

    // ✅ Validate incoming permissions against AdminPermission collection
    if (permissions && permissions.length > 0) {
      try {
        await validatePermissions(permissions)
      } catch (error) {
        return reply.code(400).send({ error: error.message });
      }
    }

    const updatedProfile = await AdminProfile.findOneAndUpdate(
      { user_id },
      {
        credentials_verified: true,
        admin_level,
        permissions,
        verified_by: userId,
        updated_at: Date.now(),
      },
      { new: true }
    );

    if (!updatedProfile) {
      return reply.code(404).send({ error: "Admin profile not found" });
    }

    return reply.send(updatedProfile);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}


export const updatePermissions = async (request, reply) => {
  try {
    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("update_admin_permissions")) {
        return reply.code(403).send({ error: "You are not authorized to update admins permissions." });
    }

    const { admin_profile_id } = request.params;
    const { permissions } = request.body;

    if (!Array.isArray(permissions)) {
      return reply.code(400).send({ error: "permissions must be an array" });
    }

    // ✅ Validate incoming permissions against AdminPermission collection
    if (permissions && permissions.length > 0) {
      try {
        await validatePermissions(permissions)
      } catch (error) {
        return reply.code(400).send({ error: error.message });
      }
    }

    const profile = await AdminProfile.findOneAndUpdate(
      { admin_profile_id },
      { $addToSet: { permissions: { $each: permissions } } },
      { new: true }
    );

    if (!profile) return reply.code(404).send({ error: 'Admin profile not found' });
    reply.send({ message: 'Permissions updated', adminProfile: profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const removePermissions = async (request, reply) => {
  try {
    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    
    if (!admin) {
      return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("remove_admin_permissions")) {
      return reply.code(403).send({ error: "You are not authorized to remove admins permissions." });
    }

    const { admin_profile_id } = request.params;
    const { permissions } = request.body;

    if (!Array.isArray(permissions)) {
      return reply.code(400).send({ error: "permissions must be an array" });
    }

    // ✅ Validate incoming permissions against AdminPermission collection
    if (permissions && permissions.length > 0) {
      try {
        await validatePermissions(permissions)
      } catch (error) {
        return reply.code(400).send({ error: error.message });
      }
    }

    const profile = await AdminProfile.findOneAndUpdate(
      { admin_profile_id },
      { $pullAll: { permissions } },   // ✅ remove one or many
      { new: true }
    );

    if (!profile) return reply.code(404).send({ error: "Admin profile not found" });
    reply.send({ message: "Permissions updated", adminProfile: profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};
