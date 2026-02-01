import parseImageUpload from "../../middleware/imageUpload.middleware.js"
import * as authController from "../../controllers/user/user.controller.js";
import * as userProfileController from "../../controllers/user/userProfile.controller.js";
import * as userRoleController from "../../controllers/user/userRole.controller.js";
import * as adminProfileController from "../../controllers/user/adminProfile.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";

export default async function userRoutes(fastify, option) {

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
  fastify.put("/update-role/:role_id", { preHandler: [fastify.authenticate, checkUserProfile] }, userRoleController.updateRole);
  fastify.get("/get-user-role", { preHandler: [fastify.authenticate, checkUserProfile] }, userRoleController.getUserRoles);
  fastify.put("/roles/:role_id/approve", { preHandler: [fastify.authenticate, checkUserProfile] }, userRoleController.approveRole);

  // Admin Profile Routes
  fastify.put("/admin/profile", { preHandler: fastify.authenticate }, adminProfileController.upsertAdminProfile);
  fastify.get("/admin/profile", { preHandler: fastify.authenticate }, adminProfileController.getAdminProfile);
  fastify.put("/admin/profile/:admin_profile_id/permissions", { preHandler: fastify.authenticate }, adminProfileController.updatePermissions)

  // User Profile Routes
  fastify.get("/get-profile", { preHandler: fastify.authenticate }, userProfileController.getProfile);
  fastify.put(
    "/create-profile",
    { preHandler: fastify.authenticate },
    async (request, reply) => {
      await parseImageUpload(request)
      return userProfileController.createProfile(request, reply);
    }
  );
  fastify.put(
    "/update-profile",
    { preHandler: fastify.authenticate },
    async (request, reply) => {
      await parseImageUpload(request)
      return userProfileController.updateProfile(request, reply);
    }
  );

  


  

}