import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import { validatePermissions } from "../../utils/permissionValidator.js"
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"
import UserProfile from "../../models/users/userProfile.model.js"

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

// Get all admin profiles with pagination
export async function getAdminsProfile(request, reply) {
  try {
    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "view_admin_profile");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });
    
    const { search, filter, page = 1, limit = 10 } = request.query || {};

    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    // Build query
    let query = {};

    // Filter by admin_level or organization_id
    if (filter) {
      query.$or = [
        { admin_level: filter },
        { organization_id: filter }
      ];
    }

    // Search by user profile fields (first_name, last_name, etc.)
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");

      // Join with UserProfile for richer search
      const matchingProfiles = await UserProfile.find({
        $or: [
          { first_name: searchRegex },
          { last_name: searchRegex },
          { middle_name: searchRegex },
          { location_country: searchRegex },
          { location_city: searchRegex }
        ]
      }).select("user_id");

      const userIds = matchingProfiles.map(p => p.user_id);
      query.user_id = { $in: userIds };
    }

    // Count total
    const totalProfiles = await AdminProfile.countDocuments(query);

    // Fetch paginated results
    const profiles = await AdminProfile.find(query)
      .sort({ created_at: -1, _id: -1 })
      .populate("user_id", "email username")
      .populate("organization_id", "name")
      .skip(skip)
      .limit(limitPerPage);

    const totalPages = Math.ceil(totalProfiles / limitPerPage);

    return {
      data: profiles,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalProfiles,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get admin profile by user_id
export async function getAdminProfile(request, reply) {
  try {
    const adminUserId = request.user._id;
    
    const check = await checkAdminPermission(adminUserId, ["super_admin", "org_admin"], "view_admin_profile");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const userId  = request.params.user_id;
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

    if (!user_id) {
      return reply.code(400).send({ error: "Missing required field" });
    }

    if (!permissions || !admin_level) {
      return reply.code(400).send({ error: "Missing required fields" })
    }

    const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "verify_admin_profile");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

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
 
    const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "update_admin_permissions");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const { user_id } = request.params;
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
      { user_id },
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

    const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "remove_admin_permissions");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const { user_id } = request.params;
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
      { user_id },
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
