import * as adminProfileController from "../../controllers/userProfile/admin.controller.js"
import * as adminProfileSchema from "../../schemas/userProfiles/adminProfile.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"

export default async function adminProfileRoutes(fastify, option) {
    const redis = option.redis;

    // Admin Profile Routes
    fastify.get("/profiles/admin/:user_id", { 
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: adminProfileSchema.getAdminProfileSchema 
    }, adminProfileController.getAdminProfile);

    fastify.get("/profiles/admin/all", { 
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: adminProfileSchema.getAdminsProfileSchema 
    }, adminProfileController.getAdminsProfile);

    fastify.put("/profiles/admin/create", { 
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: adminProfileSchema.createAdminProfileSchema 
    }, adminProfileController.createAdminProfile);

    fastify.put("/profiles/admin/:user_id/update", { 
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ],
        schema: adminProfileSchema.updateAdminProfileSchema 
    }, adminProfileController.updateAdminProfile)

    fastify.put("/profiles/admin/:user_id/verify", { 
        preHandler: [fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ],
        schema: adminProfileSchema.verifyAdminProfileSchema 
    }, adminProfileController.verifyAdminProfile);

    fastify.put("/profiles/admin/:user_id/permissions/add", { 
        preHandler: [fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger],
        schema: adminProfileSchema.updatePermissionsSchema 
    }, adminProfileController.updatePermissions)

    fastify.put("/profiles/admin/:user_id/permissions/remove", { 
        preHandler: [fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger],
        schema: adminProfileSchema.removePermissionsSchema 
    }, adminProfileController.removePermissions)

}