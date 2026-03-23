// Base schema for an insurance provider
export const InsuranceProviderSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        provider_name: { type: "string" },
        provider_code: { type: "string" },
        country: { type: "string" },
        contact_phone: { type: "string" },
        contact_email: { type: "string" },
        website_url: { type: "string" },
        is_active: { type: "boolean" },
        logo_url: {
            type: "object",
            properties: {
                url: { type: "string" },
                publicId: { type: "string" }
            }
        },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// CREATE Provider
export const createProviderSchema = {
    description: "Create a new insurance provider (Admin only)",
    tags: ["Insurance Providers"],
    body: {
        type: "object",
        required: ["provider_name", "provider_code", "country"],
        properties: {
        provider_name: { type: "string" },
        provider_code: { type: "string" },
        country: { type: "string" },
        contact_phone: { type: "string" },
        contact_email: { type: "string", format: "email" },
        website_url: { type: "string" },
        is_active: { type: "boolean" }
        }
    },
    response: {
        201: InsuranceProviderSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// LIST Providers
export const listProvidersSchema = {
    description: "List all active insurance providers with pagination",
    tags: ["Insurance Providers"],
    querystring: {
        type: "object",
        properties: {
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "array",
        items: InsuranceProviderSchema
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// GET Provider by ID
export const getProviderSchema = {
    description: "Retrieve a single insurance provider by ID",
    tags: ["Insurance Providers"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    response: {
        200: InsuranceProviderSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// UPDATE Provider
export const updateProviderSchema = {
    description: "Update an existing insurance provider (Admin only)",
    tags: ["Insurance Providers"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    body: {
        type: "object",
        properties: {
        provider_name: { type: "string" },
        contact_phone: { type: "string" },
        contact_email: { type: "string", format: "email" },
        website_url: { type: "string" },
        is_active: { type: "boolean" }
        }
    },
    response: {
        200: InsuranceProviderSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// DELETE Provider
export const deleteProviderSchema = {
    description: "Delete an insurance provider (Admin only)",
    tags: ["Insurance Providers"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    response: {
        200: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
