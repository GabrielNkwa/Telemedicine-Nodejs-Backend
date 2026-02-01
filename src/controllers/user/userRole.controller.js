import UserRole from '../../models/users/userRole.model.js';

export const assignRole = async (request, reply) => {
  try {
    const userId = request.user._id;
    const { role_type, organization_id } = request.body;

    if (!role_type) return reply.code(400).send({ error: 'role_type is required' });

    const existingRole = await UserRole.findOne({ user_id: userId, role_type });
    if (existingRole)
      return reply.code(409).send({ error: 'Role already assigned or pending' });

    const role = await UserRole.create({
      user_id: userId,
      role_type,
      organization_id,
      role_status: 'pending_approval',
    });

    reply.code(201).send({ message: 'Role request submitted', role });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const updateRole = async (request, reply) => {
  try {
    const userId = request.user.user_id;
    const { role_id } = request.params;

    const allowedFields = ['is_primary_role'];
    const updateData = {};
    allowedFields.forEach(f => {
      if (request.body[f] !== undefined) updateData[f] = request.body[f];
    });

    if (Object.keys(updateData).length === 0)
      return reply.code(400).send({ error: 'No valid fields provided' });

    if (updateData.is_primary_role === true) {
      await UserRole.updateMany({ user_id: userId }, { is_primary_role: false });
    }

    const role = await UserRole.findOneAndUpdate(
      { role_id, user_id: userId },
      { $set: updateData },
      { new: true }
    );

    if (!role) return reply.code(404).send({ error: 'Role not found' });

    reply.send({ message: 'Role updated successfully', role });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const getUserRoles = async (request, reply) => {
  try {
    const roles = await UserRole.find({ user_id: request.user._id }).sort({ is_primary_role: -1, created_at: 1 });
    reply.send({ roles });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const approveRole = async (request, reply) => {
  try {
    const { role_id } = request.params;
    const userId = request.user._id; // authenticated user

    // Look up the user's roles in the database
    const userRoles = await UserRole.find({ user_id: userId });

    // Check if any of the roles is super_admin
    const hasSuperAdmin = userRoles.some(role => role.role_type === "admin");
    if (!hasSuperAdmin) {
      return reply.code(403).send({ error: "admin required" });
    }

    // Approve the target role
    const role = await UserRole.findOneAndUpdate(
      { role_id },
      {
        role_status: "active",
        approved_by: userId,
        approved_at: new Date(),
      },
      { new: true }
    );

    if (!role) {
      return reply.code(404).send({ error: "Role not found" });
    }

    return reply.send({ message: "Role approved successfully", role });
  } catch (err) {
    console.error("Approve role error:", err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
};

