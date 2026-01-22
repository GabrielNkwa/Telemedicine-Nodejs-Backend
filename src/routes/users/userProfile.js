import fp from 'fastify-plugin';
import UserProfile from '../../models/users/userProfile.model.js';
import User from '../../models/users/user.model.js';

export default fp(async (fastify) => {

  /* ==============================
     CREATE OR UPDATE USER PROFILE
  =============================== */
  fastify.put(
    '/profile',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {

      const userObjectId = request.user.user_id;

      const allowedFields = [
        'first_name',
        'last_name',
        'middle_name',
        'date_of_birth',
        'gender',
        'profile_photo',
        'bio',
        'location_country',
        'location_state',
        'location_city',
        'location_address',
        'postal_code',
        'preferred_language',
        'timezone'
      ];

      const updateData = {};
      for (const field of allowedFields) {
        if (request.body[field] !== undefined) {
          updateData[field] = request.body[field];
        }
      }

      if (!updateData.first_name || !updateData.last_name) {
        return reply.code(400).send({
          error: 'first_name and last_name are required'
        });
      }

      const profile = await UserProfile.findOneAndUpdate(
        { user_id: userObjectId },
        {
          $set: updateData,
          $setOnInsert: {
            user_id: userObjectId
          }
        },
        {
          new: true,
          upsert: true,
          runValidators: true
        }
      );

      await User.findByIdAndUpdate(userObjectId, {
        profile_completed: true
      });

      reply.send({
        message: 'Profile updated successfully',
        profile
      });
    }
  );

});
