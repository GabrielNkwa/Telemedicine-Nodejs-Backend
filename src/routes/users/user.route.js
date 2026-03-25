import parseImageUpload from "../../middleware/imageUpload.middleware.js"

import * as authController from "../../controllers/user/user.controller.js";
import * as userProfileController from "../../controllers/user/userProfile.controller.js";
import * as userRoleController from "../../controllers/user/userRole.controller.js";

import checkUserProfile from "../../middleware/userProfile.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import { orgAdmin, superAdmin, isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js";

import * as userSchema from "../../schemas/users/user.schema.js"
import * as userProfileSchema from "../../schemas/users/userProfile.schema.js"
import * as userRoleSchema from "../../schemas/users/userRole.schema.js"

export default async function userRoutes(fastify, option) {

  const redis = option.redis;

  // fastify.get("/users", {preHandler: dataAccessLogger}, authController.getUsers)

  fastify.get("/get-user", { 
    preHandler: [
      fastify.authenticate, 
      dataAccessLogger
    ] 
  }, async (request, reply) => {
    const cacheKey = `user:${request.user._id}`;

    // Try cache first
    const cachedUser = await redis.get(cacheKey);
    if (cachedUser) {
      console.log("============ CACHED USER =============");
      console.log(JSON.parse(cachedUser));
      return reply.code(200).send(JSON.parse(cachedUser));
    }

    // Otherwise fetch from DB via controller
    const user = await authController.getUserById(request, reply);

    // Cache for 5 minutes
    const set = await redis.set(cacheKey, JSON.stringify(user), "EX", 300);
    console.log("============= DB USER ============");
    console.log(set);
    return user;
  });

  // Auth Routes
  fastify.post("/auth/register", {
    schema: userSchema.registerSchema
  }, authController.register);

  fastify.post("/auth/login", {
    schema: userSchema.loginSchema
  }, authController.login);
  
  fastify.post("/auth/logout", { 
    preHandler: fastify.authenticate,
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
  fastify.put("/user/account/:user_id/suspend", { 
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

  // User Role Routes
  fastify.post("/roles/create", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile, 
      dataAccessLogger
    ],
    schema: userRoleSchema.assignRoleSchema 
  }, userRoleController.assignRole);

  fastify.put("/roles/:role_id/update", {
    preHandler: [
      fastify.authenticate, 
      checkUserProfile, 
      dataAccessLogger
    ],
    schema: userRoleSchema.updateRoleSchema 
  }, async (request, reply) => {
    const result = await userRoleController.updateRole(request, reply);
    // Invalidate cache
    await redis.del(`userRoles:${request.user._id}`);
    return result;
  });

  fastify.get("/roles/get/user", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile, 
      dataAccessLogger
    ],
    schema: userRoleSchema.getUserRolesSchema 
  }, async (request, reply) => { 
    const cacheKey = `userRoles:${request.user._id}`; 
    // Try cache first 
    const cachedRoles = await redis.get(cacheKey); 
    if (cachedRoles) { 
      console.log("============================ CACHED ROLES ==============================");
      console.log(JSON.parse(cachedRoles));
      return reply.code(200).send(JSON.parse(cachedRoles)); 
    } 
    // Otherwise fetch from DB 
    const roles = await userRoleController.getUserRoles(request, reply); 
    // Cache for 1 hour
    await redis.set(cacheKey, JSON.stringify(roles), "EX", 3600);
    console.log("============================ DB ROLES ==============================");
    console.log(roles);
    return reply.code(200).send(roles);
  });

  fastify.put("/roles/:role_id/approve", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile, 
      checkAdminRole, 
      isOrgAdminOrSuperAdmin,
      dataAccessLogger
    ],
    schema: userRoleSchema.approveRoleSchema 
  }, async (request, reply) => {
    const result = await userRoleController.approveRole(request, reply);
    // Invalidate cache
    if (result?.role?.user_id) {
      await redis.del(`userRoles:${result.role.user_id}`);
    }
    return result;
  });

  fastify.put("/roles/:role_id/suspend", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile, 
      checkAdminRole, 
      isOrgAdminOrSuperAdmin,
      dataAccessLogger
    ],
    schema: userRoleSchema.suspendRoleSchema 
  }, async (request, reply) => {
    const result = await userRoleController.suspendRole(request, reply);
    //invalidate cache
    if (result?.role?.user_id) {
      await redis.del(`userRoles:${result.role.user_id}`);
    }
    return result;
  })

  // User Profile Routes
  fastify.get("/profiles/all/get", { 
    preHandler: [
      fastify.authenticate, 
      dataAccessLogger
    ],
    schema: userProfileSchema.getUsersProfileSchema 
  }, async (request, reply) => {
   
    const queryKeys = Object.keys(request.query || {});
    const isSearch = queryKeys.includes("search");

    // If it's a search query, skip cache entirely
    if (isSearch) {
      const profiles = await userProfileController.getUsersProfile(request, reply);
      console.log("============================ DB PROFILE (SEARCH) ==============================")
      console.log(profiles);
      return profiles; // no caching
    }

    const filterKey = queryKeys.length > 0 ? queryKeys.join("_") : "all";
    // Build cache key based on query params
    const cacheKey = `userProfile:${filterKey}`;

    // Try cache first
    const cachedProfiles = await redis.get(cacheKey);
    if (cachedProfiles) {
      console.log("============================ CACHED PROFILE ==============================");
      console.log(JSON.parse(cachedProfiles));
      return reply.code(200).send(JSON.parse(cachedProfiles));
    }
    // Otherwise fetch from DB via controller
    const profiles = await userProfileController.getUsersProfile(request, reply);
    console.log("============================ DB PROFILE ==============================");
    console.log(profiles);
    // Cache for 1 hour
    await redis.set(cacheKey, JSON.stringify(profiles), "EX", 3600);
    return profiles;
  })

  fastify.get("/profiles/:user_id/get", { 
    preHandler: [
      fastify.authenticate, 
      dataAccessLogger
    ],
    schema: userProfileSchema.getProfileSchema 
  }, async (request, reply) => {
    const cacheKey = `userProfile:${request.params.user_id}`;
    // Try cache first
    const cachedProfile = await redis.get(cacheKey);
    if (cachedProfile) {
      console.log("============================ CACHED PROFILE ==============================");
      console.log(JSON.parse(cachedProfile));
      return reply.code(200).send(JSON.parse(cachedProfile));
    }
    // Otherwise fetch from DB via controller
    const profile = await userProfileController.getProfile(request, reply);
    console.log("============================ DB PROFILE ==============================");
    console.log(profile);
    // Cache for 1 hour
    await redis.set(cacheKey, JSON.stringify(profile), "EX", 3600);
    return profile;
  });

  fastify.put("/profiles/create", 
    {
      preHandler: [
        fastify.authenticate,
        dataAccessLogger
      ],
      schema: userProfileSchema.createProfileSchema  
    }, async (request, reply) => {
      await parseImageUpload(request)
      await redis.del(`userProfile:all`)
      await redis.del(`userProfile:doctor`);
      await redis.del(`userProfile:nurse`);
      await redis.del(`userProfile:pharmacist`);
      await redis.del(`userProfile:social_worker`);
      await redis.del(`userProfile:counselor`);
      await redis.del(`userProfile:lab_technician`);
      await redis.del(`userProfile:care_coordinator`);
      await redis.del(`userProfile:community_health_worker`);

      return userProfileController.createProfile(request, reply);
    }
  );

  fastify.put("/profiles/update", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile,
      dataAccessLogger
    ],
    schema: userProfileSchema.updateProfileSchema 
  }, async (request, reply) => {
    await parseImageUpload(request);
    const result = await userProfileController.updateProfile(request, reply);
    // Invalidate cache after update
    await redis.del(`userProfile:all`)
    await redis.del(`userProfile:doctor`);
    await redis.del(`userProfile:nurse`);
    await redis.del(`userProfile:pharmacist`);
    await redis.del(`userProfile:social_worker`);
    await redis.del(`userProfile:counselor`);
    await redis.del(`userProfile:lab_technician`);
    await redis.del(`userProfile:care_coordinator`);
    await redis.del(`userProfile:community_health_worker`);

    await redis.del(`userProfile:${request.user._id}`);
    return result;
  });
}