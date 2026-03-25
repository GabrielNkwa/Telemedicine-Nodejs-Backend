import * as authController from "../../controllers/user/user.controller.js";

import checkUserProfile from "../../middleware/userProfile.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import { isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js";

import * as userSchema from "../../schemas/users/user.schema.js"

export default async function userRoutes(fastify, option) {

  const redis = option.redis;

  // fastify.get("/users", {preHandler: dataAccessLogger}, authController.getUsers)
  fastify.get("/get-user", {
      preHandler: [fastify.authenticate, dataAccessLogger],
      schema: userSchema.getUserByIdSchema
  }, async (request, reply) => {
      const cacheKey = `user:${request.user._id}`;

      let cachedUser;
      try {
          cachedUser = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedUser) {
          request.log.debug({ cacheKey }, "Cache hit for user profile");
          return reply.code(200).send(JSON.parse(cachedUser));
      }

      const user = await authController.getUserById(request, reply);
      if (reply.sent || !user) return;

      try {
          await redis.set(cacheKey, JSON.stringify(user), "EX", 300); // 5 minutes TTL
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return user;
  });

  // Debug endpoint (no schema validation) - REMOVE IN PRODUCTION
  fastify.post("/auth/register-debug", {}, async (request, reply) => {
    fastify.log.info({ body: request.body }, '[Register Debug] Request received (no schema validation)');
    return authController.register(request, reply);
  });

  // Auth Routes
  fastify.post("/auth/register", {
    schema: userSchema.registerSchema
  }, async (request, reply) => {
    fastify.log.info({ body: request.body }, '[Register Route] Request received');
    return authController.register(request, reply);
  });

  fastify.post("/auth/login", {
    onResponse: dataAccessLogger,
    schema: userSchema.loginSchema
  }, authController.login);

  fastify.post("/auth/verify-identity", {
    schema: userSchema.verifyIdentitySchema
  }, authController.verifyIdentityByOtp);

  fastify.post("/auth/verify-identity/resend", {
    schema: userSchema.resendVerifyIdentityOtpSchema
  }, authController.resendVerifyIdentityOtp);
  
  fastify.post("/auth/logout", { 
    preHandler: [fastify.authenticate, dataAccessLogger],
    schema: userSchema.logoutSchema
  }, authController.logoutUser);

  fastify.post("/auth/change-password", { 
    preHandler: [
      fastify.authenticate, 
      dataAccessLogger
    ],
    schema: userSchema.changePasswordSchema 
  }, authController.changePassword);

  fastify.post("/auth/forgot-password", {
    preHandler: [
      dataAccessLogger
    ],
    schema: userSchema.forgotPasswordSchema
  }, authController.forgotPassword); 

  fastify.post("/auth/reset-password", {
    preHandler: [
      dataAccessLogger
    ],
    schema: userSchema.resetPasswordSchema
  }, authController.resetPassword);
  
  // User Account Status Management 
  fastify.put("/user/account/:id/suspend", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile, 
      checkAdminRole, 
      isOrgAdminOrSuperAdmin, 
      dataAccessLogger
    ],
    schema: userSchema.suspendAccountSchema 
  }, authController.suspendAccount)

  fastify.put("/user/account/deactivate/request", {
    preHandler: [
      fastify.authenticate, 
      dataAccessLogger
    ] ,
    schema: userSchema.accountDeactivationRequestSchema
  }, authController.accountDeactivationRequest)

  fastify.put("/user/account/deactivate", { 
    preHandler: [
      fastify.authenticate, 
      dataAccessLogger
    ],
    schema: userSchema.deactivateAccountSchema 
  }, authController.deactivateAccount)

  fastify.put("/user/account/reactivate", {
    preHandler: dataAccessLogger,
    schema: userSchema.reactivateAccountSchema
  }, authController.reactivateAccount)

}