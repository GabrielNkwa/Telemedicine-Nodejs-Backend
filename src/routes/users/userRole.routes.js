import * as userRoleController from "../../controllers/user/userRole.controller.js";

import checkUserProfile from "../../middleware/userProfile.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import { isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js";

import * as userRoleSchema from "../../schemas/users/userRole.schema.js"

export default async function userRoleRoutes(fastify, option) {
    const redis = option.redis;

    //============= User Role Routes ===============
    fastify.post("/roles/create", { 
        preHandler: [
        fastify.authenticate, 
        checkUserProfile, 
        dataAccessLogger
        ],
        schema: userRoleSchema.assignRoleSchema 
    }, userRoleController.assignRole);

    fastify.put("/roles/:id/update", {
        preHandler: [
        fastify.authenticate, 
        checkUserProfile, 
        dataAccessLogger
        ],
        schema: userRoleSchema.updateRoleSchema 
    }, async (request, reply) => {
        const result = await userRoleController.updateRole(request, reply);
        // Invalidate cache
        try {
        await redis.del(`userRoles:${request.user._id}`);
        } catch (err) {
        request.log.warn({ err }, "Failed to invalidate userRole cache after update");
        }
        return result;
    });

    // GET User Roles (cache enabled)
    fastify.get("/roles/get/user", {
        preHandler: [fastify.authenticate, checkUserProfile, dataAccessLogger],
        schema: userRoleSchema.getUserRolesSchema
    }, async (request, reply) => {
        const cacheKey = `userRoles:${request.user._id}`;

        let cachedRoles;
        try {
            cachedRoles = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedRoles) {
            request.log.debug({ cacheKey }, "Cache hit for user roles");
            return reply.code(200).send(JSON.parse(cachedRoles));
        }

        const roles = await userRoleController.getUserRoles(request, reply);
        if (reply.sent || !roles) return;

        try {
            await redis.set(cacheKey, JSON.stringify(roles), "EX", 3600); // 1 hour TTL
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return roles;
    });

    fastify.put("/roles/:id/approve", { 
        preHandler: [
        fastify.authenticate, 
        checkUserProfile, 
        checkAdminRole, 
        isOrgAdminOrSuperAdmin,
        dataAccessLogger
        ],
        schema: userRoleSchema.approveRoleSchema 
    }, async (request, reply) => {
        const result = await userRoleController.approveRole(request, reply);
        // Invalidate cache
        if (result?.role?.user_id) {
        try {
            await redis.del(`userRoles:${result.role.user_id}`);
        } catch (err) {
            request.log.warn({ err }, "Failed to invalidate userRole caches after approval");
        }
        }
        return result;
    });

    fastify.put("/roles/:id/suspend", { 
        preHandler: [
        fastify.authenticate, 
        checkUserProfile, 
        checkAdminRole, 
        isOrgAdminOrSuperAdmin,
        dataAccessLogger
        ],
        schema: userRoleSchema.suspendRoleSchema 
    }, async (request, reply) => {
        const result = await userRoleController.suspendRole(request, reply);
        //invalidate cache
        if (result?.role?.user_id) {
            try {
                await redis.del(`userRoles:${result.role.user_id}`);
            } catch (err) {
                request.log.warn({ err }, "Failed to invalidate userRole caches after suspend");
            }
        }
        return result;
    })

}