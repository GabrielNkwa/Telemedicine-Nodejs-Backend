import {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} from "../../controllers/organization/orgDepartment.controller.js";
import { checkOrganization } from "../../middleware/checkOrg.middleware.js";
import {getOrgCheck} from "../../middleware/getOrganization.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkOrgMembership from "../../middleware/checkOrg.middleware.js"

export default async function organizationDepartmentRoutes(fastify, option) {
    const redis = option.redis;
    
    // Schema for creating a department
    const createDepartmentSchema = {
        body: {
        type: "object",
        required: [ "organization_id", "department_name", "department_type", "contact_phone", "contact_email"],
        properties: {
            organization_id: { type: "string", minLength: 1 },
            department_name: { type: "string", maxLength: 200 },
            department_type: {
            type: "string",
            enum: [
                "emergency",
                "cardiology",
                "orthopedics",
                "pharmacy",
                "administration",
                "radiology",
                "laboratory"
            ]
            },
            // head_of_department: { type: "string" },
            contact_phone: { type: "string", maxLength: 20 },
            contact_email: { type: "string", format: "email", maxLength: 255 }
        }
        }
    };

    // Schema for updating a department
    const updateDepartmentSchema = {
        body: {
        type: "object",
        // required: [ "organization_id"],
        properties: {
            // organization_id: { type: "string", minLength: 1 },
            department_name: { type: "string", maxLength: 200 },
            department_type: {
            type: "string",
            enum: [
                "emergency",
                "cardiology",
                "orthopedics",
                "pharmacy",
                "administration",
                "radiology",
                "laboratory"
            ]
            },
            // head_of_department: { type: "string" },
            contact_phone: { type: "string", maxLength: 20 },
            contact_email: { type: "string", format: "email", maxLength: 255 }
        }
        }
    };

    // Routes with validation
    fastify.post("/departments/create", { 
        preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger],
        schema: createDepartmentSchema  
        }, 
        async (request, reply) => {
            await redis.del(`departments:${request.organization_id}`); // Invalidate cache for department list
            await createDepartment(request, reply);
        }
    );

    fastify.get("/departments/org/:organization_id", {
            preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger]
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
        preHandler: [fastify.authenticate, checkOrganization, dataAccessLogger]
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
        schema: updateDepartmentSchema 
        }, 
        async (request, reply) => {
            await redis.del(`departments:${request.organization_id}`); // Invalidate cache for department list
            await redis.del(`department:${request.organization_id}:${request.params.id}`);
            return await updateDepartment(request, reply);
        }
    );

    // fastify.delete("/departments/:id/delete", {
    //     preHandler: [fastify.authenticate, checkOrganization]
    //     }, deleteDepartment
    // );
}

