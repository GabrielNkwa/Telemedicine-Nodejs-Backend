import fp from 'fastify-plugin';
import * as authController from '../../controllers/user/user.controller.js';
import * as userProfileController from '../../controllers/user/userProfile.controller.js';
import * as userRoleController from '../../controllers/user/userRole.controller.js';
import * as adminProfileController from '../../controllers/user/adminProfile.controller.js';

export default fp(async (fastify) => {
  // ---------------------
  // Auth Routes
  // ---------------------
  fastify.post('/register', authController.register);
  fastify.post('/login', authController.login);

  // ✅ Logout route (must be authenticated)
  fastify.post('/logout', { 
    preHandler: [
      fastify.authenticate
    ] 
  }, authController.logoutUser );


  // ---------------------
  // User Profile Routes
  // ---------------------
  fastify.put(
    '/profile',
    { preHandler: [fastify.authenticate] },
    userProfileController.upsertProfile
  );
  fastify.get(
    '/profile',
    { preHandler: [fastify.authenticate] },
    userProfileController.getProfile
  );

  // ---------------------
  // User Role Routes
  // ---------------------
  fastify.post(
    '/roles',
    { preHandler: [fastify.authenticate] },
    userRoleController.assignRole
  );
  fastify.put(
    '/roles/:role_id',
    { preHandler: [fastify.authenticate] },
    userRoleController.updateRole
  );
  fastify.get(
    '/roles',
    { preHandler: [fastify.authenticate] },
    userRoleController.getUserRoles
  );
  fastify.put(
    '/roles/:role_id/approve',
    { preHandler: [fastify.authenticate] },
    userRoleController.approveRole
  );

  // ---------------------
  // Admin Profile Routes
  // ---------------------
  fastify.put(
    '/admin/profile',
    { preHandler: [fastify.authenticate] },
    adminProfileController.upsertAdminProfile
  );
  fastify.get(
    '/admin/profile',
    { preHandler: [fastify.authenticate] },
    adminProfileController.getAdminProfile
  );
  fastify.put(
    '/admin/profile/:admin_profile_id/permissions',
    { preHandler: [fastify.authenticate] },
    adminProfileController.updatePermissions
  );
});
