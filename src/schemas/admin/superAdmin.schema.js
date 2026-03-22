// src/schemas/adminPermissions.schema.js

export const PermissionSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        key: { type: "string" },
        description: { type: "string" }
    }
};

export const getPermissionsSchema = {
    description: "Retrieve all application permissions",
    tags: ["Admin Permissions"],
    response: {
        200: {
        type: "array",
        items: PermissionSchema
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const createPermissionSchema = {
    description: "Create a new permission for the application",
    tags: ["Admin Permissions"],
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
            permission: PermissionSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const updatePermissionSchema = {
    description: "Update an existing permission in the application ",
    tags: ["Admin Permissions"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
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
            permission: PermissionSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const deletePermissionSchema = {
    description: "Delete an existing permission from the application",
    tags: ["Admin Permissions"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            permission: PermissionSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
