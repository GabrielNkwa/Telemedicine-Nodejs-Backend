// orgDepartment.schemas.js

// Base schema for an Organization Department
export const OrganizationDepartmentSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        organization_id: { type: "string" },
        department_id: { type: "string" },
        department_name: { type: "string" },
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
        head_of_department: { type: "string" },
        contact_phone: { type: "string" },
        contact_email: { type: "string", format: "email" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Department =====================
export const createDepartmentSchema = {
    description: "Create a new department within an organization",
    tags: ["Organization Departments"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["organization_id", "department_name", "department_type", "contact_phone", "contact_email"],
        properties: {
            organization_id: { type: "string" },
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
            contact_phone: { type: "string", maxLength: 20 },
            contact_email: { type: "string", format: "email", maxLength: 255 }
        }
    },
    response: {
        201: OrganizationDepartmentSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Departments =====================
export const getDepartmentsSchema = {
    description: "Retrieve all departments for an organization",
    tags: ["Organization Departments"],
    params: {
        type: "object",
        properties: { organization_id: { type: "string" } },
        required: ["organization_id"]
    },
    response: {
        200: { type: "array", items: OrganizationDepartmentSchema },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Department by ID =====================
export const getDepartmentByIdSchema = {
    description: "Retrieve a single department by ID",
    tags: ["Organization Departments"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" },
        id: { type: "string" }
        },
        required: ["organization_id", "id"]
    },
    response: {
        200: OrganizationDepartmentSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Department =====================
export const updateDepartmentSchema = {
    description: "Update an existing department",
    tags: ["Organization Departments"],
    params: {
        type: "object",
        properties: { 
            id: { type: "string" }, 
            organization_id: { type: "string" } 
        },
        required: ["id", "organization_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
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
        head_of_department: { type: "string" },
        contact_phone: { type: "string", maxLength: 20 },
        contact_email: { type: "string", format: "email", maxLength: 255 }
        }
    },
    response: {
        200: OrganizationDepartmentSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Department =====================
export const deleteDepartmentSchema = {
    description: "Delete a department",
    tags: ["Organization Departments"],
    params: {
        type: "object",
        properties: { 
            id: { type: "string" }, 
            organization_id: { type: "string" }
        },
        required: ["id", "organization_id"]
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            deletedDepartment: OrganizationDepartmentSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
