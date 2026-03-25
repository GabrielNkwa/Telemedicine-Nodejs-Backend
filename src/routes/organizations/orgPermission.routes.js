import * as orgPermController from "../../controllers/organization/orgPermission.controller.js"
import * as orgPermSchema from "../../schemas/organization/orgPermission.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js"

async function invalidateOrgPermissionsCaches(redis) {
    const stream = redis.scanStream({ match: "orgPermissions:list:*" });
    const keys = [];
    for await (const resultKeys of stream) {
        keys.push(...resultKeys);
    }
    if (keys.length > 0) {
        await redis.del(keys);
    }
}

export default async function orgPermRoutes(fastify, option) {
    const redis = option.redis;

    // LIST Organization Permissions (cache enabled)
    fastify.get("/admin/permissions/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
        schema: orgPermSchema.getOrgPermissionsWithAdminCheckSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
            .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        // Skip cache if search query
        if (isSearch) {
            const orgPermissions = await orgPermController.getOrgPermissionsWithAdminCheck(request, reply);
            request.log.debug("Cache skipped due to search query, fetched from DB");
            return orgPermissions;
        }

        const filterKey = queryEntries.length > 0
            ? queryEntries
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
                .join("|")
            : "all";
        const cacheKey = `orgPermissions:list:${filterKey}:admin`;

        let cachedOrgPermissions;
        try {
            cachedOrgPermissions = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedOrgPermissions) {
            request.log.debug({ cacheKey }, "Cache hit for organization permissions list");
            return reply.code(200).send(JSON.parse(cachedOrgPermissions));
        }

        const orgPermissions = await orgPermController.getOrgPermissions(request, reply);
        if (reply.sent || !orgPermissions) return;

        try {
            await redis.set(cacheKey, JSON.stringify(orgPermissions), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return orgPermissions;
    });

    // LIST Organization Permissions (cache enabled)
    fastify.get("/admin/permissions/all/org", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgPermSchema.getOrgPermissionsSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
            .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        // Skip cache if search query
        if (isSearch) {
            const orgPermissions = await orgPermController.getOrgPermissions(request, reply);
            request.log.debug("Cache skipped due to search query, fetched from DB");
            return orgPermissions;
        }

        const filterKey = queryEntries.length > 0
            ? queryEntries
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
                .join("|")
            : "all";
        const cacheKey = `orgPermissions:list:${filterKey}`;

        let cachedOrgPermissions;
        try {
            cachedOrgPermissions = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedOrgPermissions) {
            request.log.debug({ cacheKey }, "Cache hit for organization permissions list");
            return reply.code(200).send(JSON.parse(cachedOrgPermissions));
        }

        const orgPermissions = await orgPermController.getOrgPermissions(request, reply);
        if (reply.sent || !orgPermissions) return;

        try {
            await redis.set(cacheKey, JSON.stringify(orgPermissions), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return orgPermissions;
    });

    fastify.post("/admin/permissions/create/org", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: orgPermSchema.createPermissionSchema 
    }, async (request, reply) => {
        const result = await orgPermController.createPermission(request, reply);
        try {
            await redis.del(`orgPermissions:all`)
            await invalidateOrgPermissionsCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed for orgPermissions:all");
        }
        return result;
    });

    fastify.delete("/admin/permissions/delete/org/:id", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: orgPermSchema.deletePermissionSchema 
    }, async (request, reply) => {
        const result = await orgPermController.deletePermission(request, reply);
        try {
            await redis.del(`orgPermissions:all`);
            await invalidateOrgPermissionsCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed for orgPermissions:all");
        }
        return result;
    })

    fastify.put("/admin/permissions/update/org/:id", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: orgPermSchema.updatePermissionSchema 
    }, async (request, reply) => {
        const result = await orgPermController.updatePermission(request, reply);
        try {
            await redis.del(`orgPermissions:all`)
            await invalidateOrgPermissionsCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed for orgPermissions:all");
        }
        return result;
    });
}
