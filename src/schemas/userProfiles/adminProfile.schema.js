// adminProfile.schemas.js

// ===================== Base Admin Profile Schema =====================
export const AdminProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        admin_profile_id: { type: "string" },
        user_id: { type: "string" },
        organization_id: { type: "string" },
        admin_level: { type: "string" },
        permissions: {
        type: "array",
        items: { type: "string" }
        },
        credentials_verified: { type: "boolean" },
        verified_by: { type: "string" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Admin Profile =====================
export const createAdminProfileSchema = {
    description: "Create a new admin profile",
    tags: ["Admin Profile"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["organization_id"],
        properties: {
        organization_id: { type: "string" }
        }
    },
    response: {
        201: AdminProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get All Admin Profiles with Pagination =====================
export const getAdminsProfileSchema = {
    description: "Retrieve admin profiles with search, filter, and pagination (requires permission)",
    tags: ["Admin Profile"],
    querystring: {
        type: "object",
        additionalProperties: false,
        properties: {
        search: { type: "string" }, // search by user profile fields
        filter: { type: "string" }, // filter by admin_level or organization_id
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
            items: AdminProfileSchema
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

// ===================== Get Admin Profile by User =====================
export const getAdminProfileSchema = {
    description: "Retrieve a single admin profile by user_id",
    tags: ["Admin Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: AdminProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Admin Profile =====================
export const updateAdminProfileSchema = {
    description: "Update admin profile (safe fields only)",
    tags: ["Admin Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
        organization_id: { type: "string" }
        }
    },
    response: {
        200: AdminProfileSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Admin Profile =====================
export const verifyAdminProfileSchema = {
    description: "Verify admin credentials (admin only)",
    tags: ["Admin Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["permissions", "admin_level"],
        properties: {
        permissions: {
            type: "array",
            items: { type: "string" }
        },
        admin_level: { type: "string" }
        }
    },
    response: {
        200: AdminProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Permissions =====================
export const updatePermissionsSchema = {
    description: "Add permissions to an admin profile",
    tags: ["Admin Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["permissions"],
        properties: {
        permissions: {
            type: "array",
            items: { type: "string" }
        }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            adminProfile: AdminProfileSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Remove Permissions =====================
export const removePermissionsSchema = {
    description: "Remove permissions from an admin profile",
    tags: ["Admin Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["permissions"],
        properties: {
        permissions: {
            type: "array",
            items: { type: "string" }
        }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            adminProfile: AdminProfileSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
