// featureFlags.schemas.js

// ===================== Base Schema =====================
export const FeatureFlagSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        flag_id: { type: "string" },
        flag_name: { type: "string" },
        description: { type: "string" },
        is_enabled: { type: "boolean" },
        enabled_for_users: {
        type: "array",
        items: { type: "string" }
        },
        enabled_for_organizations: {
        type: "array",
        items: { type: "string" }
        },
        enabled_percentage: { type: "integer", minimum: 0, maximum: 100 },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Feature Flag =====================
export const createFeatureFlagSchema = {
    description: "Create a new feature flag (admin only)",
    tags: ["Feature Flags"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["flag_name", "is_enabled"],
        properties: {
        flag_name: { type: "string" },
        description: { type: "string" },
        is_enabled: { type: "boolean" },
        enabled_for_users: {
            type: "array",
            items: { type: "string" }
        },
        enabled_for_organizations: {
            type: "array",
            items: { type: "string" }
        },
        enabled_percentage: { type: "integer", minimum: 0, maximum: 100 }
        }
    },
    response: {
        201: FeatureFlagSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Feature Flag =====================
export const updateFeatureFlagSchema = {
    description: "Update an existing feature flag (admin only)",
    tags: ["Feature Flags"],
    body: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
            flag_name: { type: "string" },
            description: { type: "string" },
            is_enabled: { type: "boolean" },
            enabled_for_users: {
                type: "array",
                items: { type: "string" }
            },
            enabled_for_organizations: {
                type: "array",
                items: { type: "string" }
            },
            enabled_percentage: { type: "integer", minimum: 0, maximum: 100 }
        }
    },
    response: {
        200: FeatureFlagSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Feature Flags =====================
export const getFeatureFlagsSchema = {
    description: "Retrieve all enabled feature flags",
    tags: ["Feature Flags"],
    response: {
        200: {
        type: "array",
        items: FeatureFlagSchema
        },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
