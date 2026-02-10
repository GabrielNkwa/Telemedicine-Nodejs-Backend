import * as adminProfileController from "../../controllers/userProfile/admin.controller.js"

export default async function adminProfileRoutes(fastify, option) {
    const redis = option.redis;

    // Admin Profile Routes
    fastify.put("/admin/profile/create", { preHandler: fastify.authenticate }, adminProfileController.upsertAdminProfile);
    fastify.get("/admin/profile", { preHandler: fastify.authenticate }, adminProfileController.getAdminProfile);
    fastify.put("/admin/profile/:admin_profile_id/permissions", { preHandler: fastify.authenticate }, adminProfileController.updatePermissions)

}