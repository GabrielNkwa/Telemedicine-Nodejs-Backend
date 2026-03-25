import * as superAdminController from "../../controllers/admin/superAdmin.controller.js"
import * as superAdminSchema from "../../schemas/admin/superAdmin.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"

async function invalidateAppPermCaches(redis) {
  const stream = redis.scanStream({ match: "appPermissions:list:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

export default async function superAdminRoutes(fastify, option) {
    const redis = option.redis;

    // ===================== Admin Profile Routes =====================
    fastify.get("/admin/permissions/all/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.getPermissionsSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
        .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        // Skip cache if it's a search query
        if (isSearch) {
            const appPermissions = await superAdminController.getPermissions(request, reply);
            request.log.debug("Cache skipped due to search query, fetched from DB");
            return appPermissions;
        }

        // Build cache key based on query params
        const filterKey = queryEntries.length > 0
        ? queryEntries
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
            .join("|")
        : "all";
        const cacheKey = `appPermissions:list:${filterKey}`;

        let cachedAppPermissions;
        try {
            cachedAppPermissions = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedAppPermissions) {
            request.log.debug({ cacheKey }, "Cache hit for app permissions list");
            return reply.code(200).send(JSON.parse(cachedAppPermissions));
        }

        // Otherwise fetch from DB
        const appPermissions = await superAdminController.getPermissions(request, reply);
        if (reply.sent || !appPermissions) return;

        // Cache for 1 hour
        try {
            await redis.set(cacheKey, JSON.stringify(appPermissions), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return appPermissions;
    });

    fastify.post("/admin/permissions/create/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.createPermissionSchema 
    }, async (request, reply) => {
        const result = await superAdminController.createPermission(request, reply);

        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await invalidateAppPermCaches(redis);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during permission create");
            }
        }
        
        return result;
    });

    fastify.delete("/admin/permissions/delete/:id/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.deletePermissionSchema 
    }, async (request, reply) => {
        const result = await superAdminController.deletePermission(request, reply);
        
        try {
            await invalidateAppPermCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed during permission delete");
        }
  
        return result;
    })

    fastify.put("/admin/permissions/update/:id/app", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: superAdminSchema.updatePermissionSchema 
    }, async (request, reply) => {
        const result = await superAdminController.updatePermission(request, reply);
        
        try {
            await invalidateAppPermCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed during permission update");
        }
        
        return result;
    });

}
