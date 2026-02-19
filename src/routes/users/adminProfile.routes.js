import * as adminProfileController from "../../controllers/userProfile/admin.controller.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function adminProfileRoutes(fastify, option) {
    const redis = option.redis;

    // Admin Profile Routes
    fastify.put("/admin/profile/create", { preHandler: [fastify.authenticate, dataAccessLogger] }, adminProfileController.upsertAdminProfile);
    fastify.get("/admin/profile", { preHandler: [fastify.authenticate, dataAccessLogger] }, adminProfileController.getAdminProfile);
    fastify.put("/admin/profile/:admin_profile_id/permissions", { preHandler: [fastify.authenticate, dataAccessLogger] }, adminProfileController.updatePermissions)

}