// middleware/checkAdmin.middleware.js
import UserRole from "../models/users/userRole.model.js";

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
