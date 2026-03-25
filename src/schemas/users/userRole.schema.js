// userRole.schemas.js

// ===================== Base Role Schema =====================
export const UserRoleSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        role_id: { type: "string" },
        role_type: { type: "string" },
        organization_id: { type: "string" },
        role_status: { type: "string", enum: ["active", "pending_approval", "suspended"] },
        is_primary_role: { type: "boolean" },
        approved_by: { type: "string" },
        approved_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" },
        created_at: { type: "string", format: "date-time" }
    }
    };

    // ===================== Assign Role =====================
    export const assignRoleSchema = {
    description: "Assign a new role to the authenticated user",
    tags: ["User Roles"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["role_type"],
        properties: {
        role_type: { type: "string" },
        organization_id: { type: "string" }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            message: { type: "string" },
            role: UserRoleSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Role =====================
export const updateRoleSchema = {
    description: "Update an existing role (authenticated user only)",
    tags: ["User Roles"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
        id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
        is_primary_role: { type: "boolean" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            updatedRole: UserRoleSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get User Roles =====================
export const getUserRolesSchema = {
    description: "Retrieve all roles for the authenticated user",
    tags: ["User Roles"],
    response: {
        200: {
        type: "array",
        items: UserRoleSchema
        },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Suspend Role =====================
export const suspendRoleSchema = {
    description: "Suspend a user role (admin only)",
    tags: ["User Roles"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
        id: { type: "string" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            role: UserRoleSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Approve Role =====================
export const approveRoleSchema = {
    description: "Approve a user role (admin only)",
    tags: ["User Roles"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
        id: { type: "string" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            role: UserRoleSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
