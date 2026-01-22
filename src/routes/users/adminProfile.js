import fp from 'fastify-plugin';
import AdminProfile from '../../models/users/adminProfile.model.js';
import User from '../../models/users/user.model.js';

export default fp(async (fastify) => {

  /* ============================
     CREATE OR UPDATE ADMIN PROFILE
  ============================ */
  fastify.put(
    '/admin/profile',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {

      const userId = request.user.user_id;

      // Only allow users who are admins to access
      const userRoles = request.user.roles || [];
      if (!userRoles.includes('admin') && !userRoles.includes('super_admin')) {
        return reply.code(403).send({ error: 'Admin access required' });
      }

      const allowedFields = ['admin_level', 'organization_id', 'permissions'];

      const updateData = {};
      for (const field of allowedFields) {
        if (request.body[field] !== undefined) {
          updateData[field] = request.body[field];
        }
      }

      if (!updateData.admin_level || !updateData.permissions) {
        return reply.code(400).send({
          error: 'admin_level and permissions are required'
        });
      }

      const adminProfile = await AdminProfile.findOneAndUpdate(
        { user_id: userId },
        {
          $set: updateData,
          $setOnInsert: { user_id: userId }
        },
        { new: true, upsert: true, runValidators: true }
      );

      reply.send({
        message: 'Admin profile updated successfully',
        adminProfile
      });
    }
  );

  /* ============================
     GET ADMIN PROFILE
  ============================ */
  fastify.get(
    '/admin/profile',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const userId = request.user.user_id;

      const adminProfile = await AdminProfile.findOne({ user_id: userId });

      if (!adminProfile) {
        return reply.code(404).send({ error: 'Admin profile not found' });
      }

      reply.send({ adminProfile });
    }
  );

  /* ============================
     UPDATE PERMISSIONS (SUPER_ADMIN ONLY)
  ============================ */
  fastify.put(
    '/profile/:admin_profile_id/permissions',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {

      // Only super_admin can modify permissions
      const userRoles = request.user.roles || [];
      if (!userRoles.includes('super_admin')) {
        return reply.code(403).send({ error: 'Super admin access required' });
      }

      const { admin_profile_id } = request.params;
      const { permissions } = request.body;

      if (!Array.isArray(permissions)) {
        return reply.code(400).send({ error: 'permissions must be an array of strings' });
      }

      const profile = await AdminProfile.findOneAndUpdate(
        { admin_profile_id },
        { $set: { permissions } },
        { new: true }
      );

      if (!profile) {
        return reply.code(404).send({ error: 'Admin profile not found' });
      }

      reply.send({
        message: 'Permissions updated successfully',
        profile
      });
    }
  );

});
