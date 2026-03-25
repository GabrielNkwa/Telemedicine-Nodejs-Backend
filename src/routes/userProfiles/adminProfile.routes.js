import * as adminProfileController from "../../controllers/userProfile/admin.controller.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"

export default async function adminProfileRoutes(fastify, option) {
    const redis = option.redis;

    // Admin Profile Routes
    fastify.get("/admin/profile/:user_id", { 
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger] 
    }, adminProfileController.getAdminProfile);

    fastify.get("/admin/profile/all", { 
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger] 
    }, adminProfileController.getAdminsProfile);

    fastify.put("/admin/profile/create", { 
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger] 
    }, adminProfileController.createAdminProfile);

    fastify.put("/admin/profile/:user_id/update", { 
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ] 
    }, adminProfileController.updateAdminProfile)

    fastify.put("/admin/profile/:user_id/verify", { 
        preHandler: [fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ] 
    }, adminProfileController.verifyAdminProfile);

    fastify.put("/admin/profile/:admin_profile_id/permissions/add", { 
        preHandler: [fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger] 
    }, adminProfileController.updatePermissions)

    fastify.put("/admin/profile/:admin_profile_id/permissions/remove", { 
        preHandler: [fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger] 
    }, adminProfileController.removePermissions)

}