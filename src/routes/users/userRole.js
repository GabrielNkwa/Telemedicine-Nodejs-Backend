import fp from 'fastify-plugin';
import UserRole from '../../models/users/userRole.model.js';

export default fp(async (fastify) => {

  /* ============================
     ASSIGN / REQUEST ROLE
  ============================ */
  fastify.post(
    '/roles',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {

      const userObjectId = request.user.user_id;
      const { role_type, organization_id } = request.body;

      if (!role_type) {
        return reply.code(400).send({ error: 'role_type is required' });
      }

      const existingRole = await UserRole.findOne({
        user_id: userObjectId,
        role_type
      });

      if (existingRole) {
        return reply.code(409).send({
          error: 'Role already assigned or pending'
        });
      }

      const role = await UserRole.create({
        user_id: userObjectId,
        role_type,
        organization_id,
        role_status: 'pending_approval'
      });

      reply.code(201).send({
        message: 'Role request submitted',
        role
      });
    }
  );

  /* ============================
     UPDATE ROLE (SELF)
     - Primary role toggle
  ============================ */
  fastify.put(
    '/roles/:role_id',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {

      const { role_id } = request.params;
      const userObjectId = request.user.user_id;

      const allowedFields = ['is_primary_role'];
      const updateData = {};

      for (const field of allowedFields) {
        if (request.body[field] !== undefined) {
          updateData[field] = request.body[field];
        }
      }

      if (Object.keys(updateData).length === 0) {
        return reply.code(400).send({ error: 'No valid fields provided' });
      }

      if (updateData.is_primary_role === true) {
        await UserRole.updateMany(
          { user_id: userObjectId },
          { is_primary_role: false }
        );
      }

      const role = await UserRole.findOneAndUpdate(
        { role_id, user_id: userObjectId },
        { $set: updateData },
        { new: true }
      );

      if (!role) {
        return reply.code(404).send({ error: 'Role not found' });
      }

      reply.send({
        message: 'Role updated successfully',
        role
      });
    }
  );

  /* ============================
     GET USER ROLES
  ============================ */
  fastify.get(
    '/roles',
    { preHandler: [fastify.authenticate] },
    async (request) => {

      return UserRole.find({
        user_id: request.user.user_id
      }).sort({ is_primary_role: -1, created_at: 1 });
    }
  );

});
