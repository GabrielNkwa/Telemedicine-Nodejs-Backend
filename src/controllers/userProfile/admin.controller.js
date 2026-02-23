import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

// Create admin profile
export async function createAdminProfile(request, reply) {
  try {
    const { user_id, admin_level, organization_id, permissions } = request.body;

    // Required field validation
    if (!user_id || !admin_level || !permissions) {
      return reply.code(400).send({ error: "Missing required fields" });
    }

    const newProfile = new AdminProfile({
      user_id,
      admin_level,
      organization_id,
      permissions,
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
    const profiles = await AdminProfile.find();

    if (!profiles || profiles.length === 0) {
      return reply.code(404).send({ error: "Admins not found" });
    }

    return profiles;
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get admin profile by user_id
export async function getAdminProfile(request, reply) {
  try {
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
    const userId = request.user._id;

    const allowedUpdates = ["admin_level", "organization_id", "permissions"];

    if (String(userId) !== String(user_id)) {
      return reply.code(403).send({ error: "Access denied" });
    }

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

    const { user_id } = request.params;
    const verified_by = request.user._id;

    const updatedProfile = await AdminProfile.findOneAndUpdate(
      { user_id },
      {
        credentials_verified: true,
        verified_by,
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
    const userRoles = request.user.roles || [];
    if (!userRoles.includes('super_admin')) return reply.code(403).send({ error: 'Super admin required' });

    const { admin_profile_id } = request.params;
    const { permissions } = request.body;

    if (!Array.isArray(permissions))
      return reply.code(400).send({ error: 'permissions must be an array' });

    const profile = await AdminProfile.findOneAndUpdate(
      { admin_profile_id },
      { $set: { permissions } },
      { new: true }
    );

    if (!profile) return reply.code(404).send({ error: 'Admin profile not found' });
    reply.send({ message: 'Permissions updated', adminProfile: profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};