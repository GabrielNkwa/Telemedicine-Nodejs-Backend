import parseImageUpload from "../../middleware/imageUpload.middleware.js"
import * as authController from "../../controllers/user/user.controller.js";
import * as userProfileController from "../../controllers/user/userProfile.controller.js";
import * as userRoleController from "../../controllers/user/userRole.controller.js";
import * as adminProfileController from "../../controllers/user/adminProfile.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";

export default async function userRoutes(fastify, option) {

  const redis = option.redis;

  // fastify.get("/users", authController.getUsers)

  // Auth Routes
  fastify.post("/register", authController.register);
  fastify.post("/login", authController.login);
  fastify.post("/logout", { preHandler: fastify.authenticate }, authController.logoutUser);
  fastify.post("/change-password", { preHandler: fastify.authenticate }, authController.changePassword);
  fastify.post("/forgot-password", authController.forgotPassword); 
  fastify.post("/reset-password", authController.resetPassword);

  // User Role Routes
  fastify.post("/create-role", { preHandler: [fastify.authenticate, checkUserProfile] }, userRoleController.assignRole);
  
  fastify.put("/update-role/:role_id", { preHandler: [fastify.authenticate, checkUserProfile] }, async (request, reply) => {
    const result = await userRoleController.updateRole(request, reply);
    // Invalidate cache
    await redis.del(`userRoles:${request.user._id}`);
    return result;
  });
  
  fastify.get("/get-user-role", { preHandler: [fastify.authenticate, checkUserProfile] }, async (request, reply) => { 
    const cacheKey = `userRoles:${request.user._id}`; 
    // Try cache first 
    const cachedRoles = await redis.get(cacheKey); 
    if (cachedRoles) { 
      return reply.code(200).send(JSON.parse(cachedRoles)); 
    } 
    // Otherwise fetch from DB 
    const roles = await userRoleController.getUserRoles(request, reply); 
    // Cache for 5 minutes 
    await redis.set(cacheKey, JSON.stringify(roles), "EX", 300);
    const cachedAfterSet = await redis.get(cacheKey);
    return reply.code(200).send(roles);
  });

  fastify.put("/roles/:role_id/approve", { preHandler: [fastify.authenticate, checkUserProfile] }, async (request, reply) => {
    const result = await userRoleController.approveRole(request, reply);
    // Invalidate cache
    await redis.del(`userRoles:${request.user._id}`);
    return result;
  });


  // Admin Profile Routes
  fastify.put("/admin/profile", { preHandler: fastify.authenticate }, adminProfileController.upsertAdminProfile);
  fastify.get("/admin/profile", { preHandler: fastify.authenticate }, adminProfileController.getAdminProfile);
  fastify.put("/admin/profile/:admin_profile_id/permissions", { preHandler: fastify.authenticate }, adminProfileController.updatePermissions)

  // User Profile Routes
  fastify.get("/get-profile", { preHandler: fastify.authenticate }, async (request, reply) => {
    const cacheKey = `userProfile:${request.user._id}`;
    // Try cache first
    const cachedProfile = await redis.get(cacheKey);
    if (cachedProfile) {
      return reply.code(200).send(JSON.parse(cachedProfile));
    }
    // Otherwise fetch from DB via controller
    const profile = await userProfileController.getProfile(request, reply);
    // Cache for 5 minutes
    await redis.set(cacheKey, JSON.stringify(profile), "EX", 300);
    return profile;
  });

  fastify.put(
    "/create-profile",
    { preHandler: fastify.authenticate },
    async (request, reply) => {
      await parseImageUpload(request)
      return userProfileController.createProfile(request, reply);
    }
  );

  fastify.put("/update-profile", { preHandler: fastify.authenticate }, async (request, reply) => {
    await parseImageUpload(request);
    const result = await userProfileController.updateProfile(request, reply);
    // Invalidate cache after update
    await redis.del(`userProfile:${request.user._id}`);
    return result;
  });


  


  

}