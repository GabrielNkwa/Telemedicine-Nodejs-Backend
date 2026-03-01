import UserRole from '../../models/users/userRole.model.js';

export const assignRole = async (request, reply) => {
  try {
    const userId = request.user._id;
    const { role_type, organization_id } = request.body;

    if (!role_type) return reply.code(400).send({ error: 'role_type is required' });

    if (role_type === "admin") {
      return reply.code(403).send({error: "Admin role cannot be self-assigned"})
    }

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
    const userId = request.user._id;
    const { role_id } = request.params;

    const allowedFields = ['is_primary_role'];
    const updateData = {};
    allowedFields.forEach(f => {
      if (request.body[f] !== undefined) updateData[f] = request.body[f];
    });

    if (Object.keys(updateData).length === 0)
      return reply.code(400).send({ error: 'No valid fields provided' });

    // 🔹 Find role 
    const role = await UserRole.findOne({ role_id }); 
    
    if (!role) { 
      return reply.code(404).send({ 
        error: 'Role not found' 
      }); 
    }

    // 🔹 Ownership check: only creator can update 
    if (String(role.user_id) !== String(userId)) { 
      return reply.code(403).send({ 
        error: 'You are not authorized to update this role' 
      }); 
    }

    if (updateData.is_primary_role === true) {
      await UserRole.updateMany({ user_id: userId }, { is_primary_role: false });
    }

    // 🔹 Always set role_status to pending_verification on update 
    updateData.role_status = 'pending_approval';

    const updatedRole = await UserRole.findOneAndUpdate(
      { role_id },
      { $set: updateData },
      { new: true }
    );

    reply.code(200).send({ 
      message: 'Role updated successfully', 
      updatedRole 
    });

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const getUserRoles = async (request, reply) => {
  try {
    const roles = await UserRole.find({ user_id: request.user._id }).sort({ is_primary_role: -1, created_at: 1 });
    return roles;
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const suspendRole = async (request, reply) => {
  try {
    const { role_id } = request.params;

    const role = await UserRole.findOneAndUpdate(
      { role_id },
      {
        role_status: "suspended",
        updated_at: new Date()
      },
      { new: true }
    )

    if (!role) {
      return reply.code(404).send({error: "User role not found"})
    }

    return reply.send({ message: "Role suspended successfully", role });

  } catch (error) {
    console.error("Suspend role error:", err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
}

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

