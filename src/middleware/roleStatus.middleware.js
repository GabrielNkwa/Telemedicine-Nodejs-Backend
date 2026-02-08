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
