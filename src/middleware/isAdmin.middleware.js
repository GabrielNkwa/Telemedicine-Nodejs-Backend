// middleware/checkAdmin.middleware.js
import UserRole from "../models/users/userRole.model.js";
import AdminProfile from "../models/userProfiles/adminProfile.model.js";

//admin_level="super_admin","org_admin","moderator","support_staff"

// Super Admin: They control the entire platform. Creating or editing flags and settings affects everyone (all organizations, doctors, patients). That’s why only they should have this power.

// Org Admin: They can apply or toggle certain flags/settings within their own organization if the super admin allows it, but they shouldn’t create new ones.

// Moderator: Focused on community and content moderation — no access to system configuration.

// Support Staff: Handles patient and doctor support issues — no access to system configuration.

// 🏆 Super Admin
// Role in verification:

// Defines the global verification policy (what documents are required, what checks must be done).

// Can override or finalize verification decisions if disputes arise.

// Has access to audit logs and compliance reports.

// Example: Sets the rule that every doctor must upload a medical license and have it cross‑checked with a national registry.

// 🏢 Org Admin
// Role in verification:

// Handles day‑to‑day onboarding for staff within their organization (hospital/clinic).

// Reviews submitted documents (licenses, certifications, IDs).

// Approves or rejects profiles based on compliance with the super admin’s rules.

// Example: Hospital A’s org admin verifies that Dr. Smith’s license is valid before allowing them to see patients.

// 👩‍💻 Moderator
// Role in verification:

// No direct role in professional verification.

// Focuses on community moderation (forums, patient chats).

// Example: Ensures that discussions in patient support groups remain respectful, but does not verify medical credentials.

// 📞 Support Staff
// Role in verification:

// Provides technical and procedural support during onboarding.

// Helps doctors or pharmacists upload documents correctly.

// Escalates issues to org admins if something looks wrong.

// Example: Assists a nurse who is struggling to upload their certification, but does not decide if it’s valid.

export default async function checkAdminRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find active role for this user
    const role = await UserRole.findOne({
      user_id: userId,
      role_type: "admin",
      role_status: "active"
    });

    if (!role) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. Admin role required."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role: " + err.message
    });
  }
}

export async function supportStaffAdmin(request, reply) {
  try {const userId = request.user._id; // comes from fastify.authenticate
    
    const adminLevel = await AdminProfile.findOne({
      user_id: userId,
      admin_level: "support_staff",
      credentials_verified: true
    })

    if (!adminLevel) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. Admin role required."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking admin level: " + err.message
    });
  }
}

export async function moderatorAdmin(request, reply) {
  try {const userId = request.user._id; // comes from fastify.authenticate
    
    const adminLevel = await AdminProfile.findOne({
      user_id: userId,
      admin_level: "moderator",
      credentials_verified: true
    })

    if (!adminLevel) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. Admin role required."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking admin level: " + err.message
    });
  }
}

export async function orgAdmin(request, reply) {
  try {const userId = request.user._id; // comes from fastify.authenticate
    
    const adminLevel = await AdminProfile.findOne({
      user_id: userId,
      admin_level: "org_admin",
      credentials_verified: true
    })

    if (!adminLevel) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. Admin role required."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking admin level: " + err.message
    });
  }
}

export async function superAdmin(request, reply) {
  try {const userId = request.user._id; // comes from fastify.authenticate
    
    const adminLevel = await AdminProfile.findOne({
      user_id: userId,
      admin_level: "super_admin",
      credentials_verified: true
    })

    if (!adminLevel) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. Admin role required."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking admin level: " + err.message
    });
  }
}

export async function isOrgAdminOrSuperAdmin(request, reply) {
  try {const userId = request.user._id; // comes from fastify.authenticate
    
    const adminLevel = await AdminProfile.findOne({
      _id: userId,
      admin_level: { $in: ["org_admin", "super_admin"] },
      credentials_verified: true
    })

    if (!adminLevel) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. Admin role required."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking admin level: " + err.message
    });
  }
}