import {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} from "../../controllers/organization/orgDepartment.controller.js";
import { checkOrganization } from "../../middleware/checkOrg.middleware.js";

export default async function organizationDepartmentRoutes(fastify, options) {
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
        properties: {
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
        preHandler: [fastify.authenticate, checkOrganization],
        schema: createDepartmentSchema  
        }, createDepartment
    );

    fastify.get("/departments", {
            preHandler: [fastify.authenticate]
        }, getDepartments
    );

    fastify.get("/departments/:id", {
        preHandler: [fastify.authenticate]
        }, getDepartmentById
    );

    fastify.put("/departments/:id", { 
        preHandler: [fastify.authenticate, checkOrganization],
        schema: updateDepartmentSchema 
        }, updateDepartment
    );

    fastify.delete("/departments/:id", {
        preHandler: [fastify.authenticate, checkOrganization]
        }, deleteDepartment
    );
}

