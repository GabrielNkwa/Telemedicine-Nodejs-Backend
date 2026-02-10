import AdminProfile from '../../models/userProfiles/adminProfile.model.js';

export const upsertAdminProfile = async (request, reply) => {
  try {
    const userId = request.user.user_id;
    const userRoles = request.user.roles || [];

    if (!userRoles.includes('admin') && !userRoles.includes('super_admin'))
      return reply.code(403).send({ error: 'Admin access required' });

    const allowedFields = ['admin_level', 'organization_id', 'permissions'];
    const updateData = {};
    allowedFields.forEach(f => {
      if (request.body[f] !== undefined) updateData[f] = request.body[f];
    });

    if (!updateData.admin_level || !updateData.permissions)
      return reply.code(400).send({ error: 'admin_level and permissions required' });

    const profile = await AdminProfile.findOneAndUpdate(
      { user_id: userId },
      { $set: updateData, $setOnInsert: { user_id: userId } },
      { new: true, upsert: true, runValidators: true }
    );

    reply.send({ message: 'Admin profile updated', adminProfile: profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const getAdminProfile = async (request, reply) => {
  try {
    const profile = await AdminProfile.findOne({ user_id: request.user.user_id });
    if (!profile) return reply.code(404).send({ error: 'Admin profile not found' });
    reply.send({ adminProfile: profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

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
