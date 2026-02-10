// middleware/checkActiveRole.middleware.js
import UserRole from "../models/users/userRole.model.js";

export default async function checkActiveRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}

export async function checkDoctorRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: "doctor"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active and must be a doctor."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}

export async function checkCounselorRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: "counselor"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active and must be a counselor."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}

export async function checkNurseRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: "nurse"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active and must be a nurse."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}

export async function checkPatientRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: "patient"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active and must be a patient."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}

export async function checkPharmacistRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: "pharmacist"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active and must be a pharmacist."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}

export async function checkSocialWorkerRole(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate

    // find any active role for this user
    const activeRole = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: "social_worker"
    });

    if (!activeRole) {
      return reply.code(403).send({
        success: false,
        message: "Access denied. User role must be active and must be a social_worker."
      });
    }

    // allow request to continue
  } catch (err) {
    return reply.code(500).send({
      success: false,
      error: "Error checking user role status: " + err.message
    });
  }
}
