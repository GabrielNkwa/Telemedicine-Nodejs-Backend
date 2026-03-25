// orgPermission.schemas.js

// Base schema for an Organization Permission
export const OrgPermissionSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        key: { type: "string" },
        description: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Get Org Permissions =====================
export const getOrgPermissionsWithAdminCheckSchema = {
    description: "Retrieve organization permissions with search, filter, and pagination (Admin only)",
    tags: ["Organization Permissions"],
    querystring: {
        type: "object",
        properties: {
        search: { type: "string" },
        filter: { type: "string" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            data: {
            type: "array",
            items: OrgPermissionSchema
            },
            pagination: {
            type: "object",
            properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
                totalPages: { type: "integer" },
                nextPage: { type: ["integer", "null"] },
                prevPage: { type: ["integer", "null"] }
            }
            }
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Org Permissions =====================
export const getOrgPermissionsSchema = {
    description: "Retrieve organization permissions with search, filter, and pagination",
    tags: ["Organization Permissions"],
    querystring: {
        type: "object",
        properties: {
        search: { type: "string" },
        filter: { type: "string" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            data: {
            type: "array",
            items: OrgPermissionSchema
            },
            pagination: {
            type: "object",
            properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
                totalPages: { type: "integer" },
                nextPage: { type: ["integer", "null"] },
                prevPage: { type: ["integer", "null"] }
            }
            }
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Create Org Permission =====================
export const createPermissionSchema = {
    description: "Create a new organization permission (Admin only)",
    tags: ["Organization Permissions"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["key"],
        properties: {
        key: { type: "string" },
        description: { type: "string" }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            message: { type: "string" },
            permission: OrgPermissionSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Org Permission =====================
export const updatePermissionSchema = {
    description: "Update an existing organization permission (Admin only)",
    tags: ["Organization Permissions"],
    params: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
        key: { type: "string" },
        description: { type: "string" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            permission: OrgPermissionSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Org Permission =====================
export const deletePermissionSchema = {
    description: "Delete an organization permission (Admin only)",
    tags: ["Organization Permissions"],
    params: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            permission: OrgPermissionSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
