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
export const getOrgPermissionsSchema = {
    description: "Retrieve all organization permissions (Admin only)",
    tags: ["Organization Permissions"],
    response: {
        200: { type: "array", items: OrgPermissionSchema },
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
