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
import checkOrgMembership from "../../middleware/checkOrg.middleware.js"

export default async function organizationDepartmentRoutes(fastify, option) {
    const redis = option.redis;

    // Routes with validation
    fastify.post("/departments/create", { 
        preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
        schema: orgDepartmentSchema.createDepartmentSchema  
        }, 
        async (request, reply) => {
            await redis.del(`departments:${request.organization_id}`); // Invalidate cache for department list
            await createDepartment(request, reply);
        }
    );

    fastify.get("/departments/org/:organization_id", {
            preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
            schema: orgDepartmentSchema.getDepartmentsSchema
        }, 
        async (request, reply) => {
            const cacheKey = `departments:${request.params.organization_id}`;
            
            // Check Redis cache first
            const cachedData = await redis.get(cacheKey);
            if (cachedData) {
                console.log("========== Cached departments =========")
                console.log(JSON.parse(cachedData))
                return JSON.parse(cachedData);
            }

            // If not in cache, fetch from database
            const departments = await getDepartments(request, reply);
            // Store the result in Redis cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(departments), 'EX', 3600);
            console.log("========== DB departments =========")
            console.log(departments)
            return departments;
        }
    );

    fastify.get("/departments/:organization_id/:id", {
            preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
            schema: orgDepartmentSchema.getDepartmentByIdSchema
        }, 
        async (request, reply) => {
            const cacheKey = `department:${request.params.organization_id}:${request.params.id}`;
            
            // Check Redis cache first
            const cachedData = await redis.get(cacheKey);
            if (cachedData) {
                console.log("========== Cached department =========")
                console.log(JSON.parse(cachedData))
                return JSON.parse(cachedData);
            }
            
            // If not in cache, fetch from database
            const department = await getDepartmentById(request, reply);
            // Store the result in Redis cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(department), 'EX', 3600);
            console.log("========== DB department =========")
            console.log(department)
            return department;
           
        }
    );

    fastify.put("/departments/:id/update", { 
            preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
            schema: orgDepartmentSchema.updateDepartmentSchema 
        }, 
        async (request, reply) => {
            await redis.del(`departments:${request.organization_id}`); // Invalidate cache for department list
            await redis.del(`department:${request.organization_id}:${request.params.id}`);
            return await updateDepartment(request, reply);
        }
    );

    // fastify.delete("/departments/:id/delete", {
    //         preHandler: [fastify.authenticate, checkOrganization],
    //         schema: orgDepartmentSchema.deleteDepartmentSchema
    //     }, deleteDepartment
    // );
}

