import * as superAdminController from "../../controllers/admin/superAdmin.controller.js"
import * as superAdminSchema from "../../schemas/admin/superAdmin.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"

export default async function superAdminRoutes(fastify, option) {
    const redis = option.redis;

    // ===================== Admin Profile Routes =====================
    fastify.get("/admin/permissions/all/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.getPermissionsSchema
    }, async (request, reply) => {
        const cacheKey = `appPermissions:all`

        //try catch first
        const cachedAppPermissions = await redis.get(cacheKey)
        if (cachedAppPermissions) {
          console.log("=============== CACHED app Permissions  =================");
          console.log(JSON.parse(cachedAppPermissions));
          return reply.code(200).send(JSON.parse(cachedAppPermissions));
        }

        // Otherwise fetch fom DB
        const appPermissions = await superAdminController.getPermissions(request, reply);
        if (!appPermissions) return;
        // Cache for 1 hour
        await redis.set(cacheKey, JSON.stringify(appPermissions), "EX", 3600);
        console.log("================ DB app Permissions ===================");
        console.log(appPermissions);

        return appPermissions;
    });

    fastify.post("/admin/permissions/create/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.createPermissionSchema 
    }, async (request, reply) => {
        await redis.del(`appPermissions:all`)
        return superAdminController.createPermission(request, reply);
    });

    fastify.delete("/admin/permissions/delete/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.deletePermissionSchema 
    }, async (request, reply) => {
        await redis.del(`appPermissions:all`)
        return superAdminController.deletePermission(request, reply);
    })

    fastify.put("/admin/permissions/update/app/:id", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.updatePermissionSchema 
    }, async (request, reply) => {
        await redis.del(`appPermissions:all`)
        return superAdminController.updatePermission(request, reply);
    });

}
