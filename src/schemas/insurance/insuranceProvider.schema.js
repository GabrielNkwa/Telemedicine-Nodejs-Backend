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
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            required: ["provider_name", "provider_code", "country"],
            properties: {
                provider_name: { type: "string" },
                provider_code: { type: "string" },
                country: { type: "string" },
                contact_phone: { type: "string" },
                contact_email: { type: "string", format: "email" },
                website_url: { type: "string" },
                is_active: { type: "boolean" },
                logo: { type: "string", format: "binary" } // optional file upload
            }
            }
        }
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

// UPDATE Provider
export const updateProviderSchema = {
    description: "Update an existing insurance provider (Admin only)",
    tags: ["Insurance Providers"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            properties: {
                provider_name: { type: "string" },
                contact_phone: { type: "string" },
                contact_email: { type: "string", format: "email" },
                website_url: { type: "string" },
                is_active: { type: "boolean" },
                logo: { type: "string", format: "binary" } // optional file upload
            }
            }
        }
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

// LIST Providers
export const listProvidersSchema = {
    description: "Retrieve insurance providers with search, filter, and pagination",
    tags: ["Insurance Providers"],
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
            items: InsuranceProviderSchema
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
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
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
