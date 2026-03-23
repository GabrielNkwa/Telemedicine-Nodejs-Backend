import * as orgPermController from "../../controllers/organization/orgPermission.controller.js"
import * as orgPermSchema from "../../schemas/organization/orgPermission.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js"

export default async function orgPermRoutes(fastify, option) {
    const redis = option.redis;

    fastify.get("/admin/permissions/all/org", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgPermSchema.getOrgPermissionsSchema 
    }, async (request, reply) => {
        const cacheKey = `orgPermissions:all`

        //try catch first
        const cachedOrgPermissions = await redis.get(cacheKey)
        if (cachedOrgPermissions) {
          console.log("=============== CACHED org Permissions  =================");
          console.log(JSON.parse(cachedOrgPermissions));
          return reply.code(200).send(JSON.parse(cachedOrgPermissions));
        }

        // Otherwise fetch fom DB
        const orgPermissions = await orgPermController.getOrgPermissions(request, reply);
        if (reply.statusCode >= 400) return;
        // Cache for 1 hour
        await redis.set(cacheKey, JSON.stringify(orgPermissions), "EX", 3600);
        console.log("================ DB org Permissions ===================");
        console.log(orgPermissions);

        return orgPermissions;
    });

    fastify.post("/admin/permissions/create/org", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: orgPermSchema.createPermissionSchema 
    }, async (request, reply) => {
        await redis.del(`orgPermissions:all`)
        return orgPermController.createPermission(request, reply);
    });

    fastify.delete("/admin/permissions/delete/org/:id", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: orgPermSchema.deletePermissionSchema 
    }, async (request, reply) => {
        await redis.del(`orgPermissions:all`)
        return orgPermController.deletePermission(request, reply);
    })

    fastify.put("/admin/permissions/update/org/:id", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: orgPermSchema.updatePermissionSchema 
    }, async (request, reply) => {
        await redis.del(`orgPermissions:all`)
        return orgPermController.updatePermission(request, reply);
    });
}
