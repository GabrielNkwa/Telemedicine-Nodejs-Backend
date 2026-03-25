import {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} from "../../controllers/organization/orgDepartment.controller.js";
import * as orgDepartmentSchema from "../../schemas/organization/orgDepartment.schema.js"
import { checkOrganization } from "../../middleware/checkOrg.middleware.js";
import {getOrgCheck} from "../../middleware/getOrganization.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import {checkOrgMembership} from "../../middleware/checkOrg.middleware.js"

export default async function organizationDepartmentRoutes(fastify, option) {
    const redis = option.redis;

    // Routes with validation
    fastify.post("/departments/create", { 
        preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
        schema: orgDepartmentSchema.createDepartmentSchema  
        }, 
        async (request, reply) => {
            const result = await createDepartment(request, reply);
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                try {
                    await redis.del(`departments:${request.organization_id}`); // Invalidate cache for department list
                } catch (err) {
                    request.log.warn({ err, organization_id: request.organization_id }, "Redis DEL failed, proceeding without cache invalidation");
                }
            }
            return result
        }
    );

    // LIST Departments by Organization (cache enabled)
    fastify.get("/departments/org/:organization_id", {
        preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
        schema: orgDepartmentSchema.getDepartmentsSchema
    }, async (request, reply) => {
        const cacheKey = `departments:${request.organization_id}`;

        let cachedDepartments;
        try {
            cachedDepartments = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedDepartments) {
            request.log.debug({ cacheKey }, "Cache hit for organization departments");
            return reply.code(200).send(JSON.parse(cachedDepartments));
        }

        const departments = await getDepartments(request, reply);
        if (reply.sent || !departments) return;

        try {
            await redis.set(cacheKey, JSON.stringify(departments), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return departments;
    });

    // GET Department by ID (cache enabled)
    fastify.get("/departments/:organization_id/:id", {
        preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
        schema: orgDepartmentSchema.getDepartmentByIdSchema
    }, async (request, reply) => {
        const cacheKey = `department:${request.organization_id}:${request.params.id}`;

        let cachedDepartment;
        try {
            cachedDepartment = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedDepartment) {
            request.log.debug({ cacheKey }, "Cache hit for department");
            return reply.code(200).send(JSON.parse(cachedDepartment));
        }

        const department = await getDepartmentById(request, reply);
        if (reply.sent || !department) return;

        try {
            await redis.set(cacheKey, JSON.stringify(department), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return department;
    });

    fastify.put("/departments/:organization_id/:id/update", { 
            preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
            schema: orgDepartmentSchema.updateDepartmentSchema 
        }, 
        async (request, reply) => {
            const result = await updateDepartment(request, reply);
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                try {
                    await redis.del(`departments:${request.organization_id}`);
                    await redis.del(`department:${request.organization_id}:${request.params.id}`);
                } catch (err) {
                    request.log.warn({ err, organization_id: request.organization_id }, "Redis DEL failed, proceeding without cache invalidation");
                }
            }
            return result;
        }
    );

    fastify.delete("/departments/:organization_id/:id/delete", {
            preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
            schema: orgDepartmentSchema.deleteDepartmentSchema
        }, 
        async (request, reply) => {
            const result = await deleteDepartment(request, reply);
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                try {
                    await redis.del(`departments:${request.organization_id}`);
                    await redis.del(`department:${request.organization_id}:${request.params.id}`);
                } catch (err) {                
                    request.log.warn({ err, organization_id: request.organization_id }, "Redis DEL failed, proceeding without cache invalidation");
                }
            }
            return result;
        }
        
    );
}

