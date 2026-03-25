// organization.schemas.js

// Base Organization schema
export const OrganizationSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        organization_id: { type: "string" },
        organization_name: { type: "string" },
        organization_type: { type: "string" },
        registration_number: { type: "string" },
        email: { type: "string", format: "email" },
        phone_number: { type: "string" },
        location_address: { type: "string" },
        location_city: { type: "string" },
        location_state: { type: "string" },
        location_country: { type: "string" },
        postal_code: { type: "string" },
        website_url: { type: "string" },
        description: { type: "string" },
        coordinates_lat: { type: "number" },
        coordinates_lng: { type: "number" },
        operating_hours: { type: "string" },
        tax_id: { type: "string" },
        logo_url: {
            type: "object",
            properties: {
                url: { type: "string" },
                publicId: { type: "string" }
            }
        },
        // ✅ Bank account details
        bank_account: {
            type: "object",
            properties: {
                account_name: { type: "string" },
                account_number: { type: "string" },
                bank_name: { type: "string" },
                bank_branch: { type: "string" },
                swift_code: { type: "string" },
                iban: { type: "string" },
                currency: { type: "string" }
            }
        },
        created_by: { type: "string" },
        is_verified: { type: "boolean" },
        verified_by: { type: "string" },
        verified_at: { type: "string", format: "date-time" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// CREATE Organization
export const createOrganizationSchema = {
    description: "Create a new organization",
    tags: ["Organizations"],
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            required: [
                "organization_name",
                "organization_type",
                "registration_number",
                "email",
                "phone_number",
                "location_address",
                "location_city",
                "location_state",
                "location_country",
                "postal_code",
                "description",
                "operating_hours",
                "tax_id",
                "account_name",
                "account_number",
                "bank_name",
                "currency",
                "logo_url"
            ],
            properties: {
                organization_name: { type: "string" },
                organization_type: { type: "string" },
                registration_number: { type: "string" },
                email: { type: "string", format: "email" },
                phone_number: { type: "string" },
                location_address: { type: "string" },
                location_city: { type: "string" },
                location_state: { type: "string" },
                location_country: { type: "string" },
                postal_code: { type: "string" },
                website_url: { type: "string" },
                description: { type: "string" },
                coordinates_lat: { type: "number" },
                coordinates_lng: { type: "number" },
                operating_hours: { type: "string" },
                tax_id: { type: "string" },
                logo_url: { type: "string", format: "binary" }, // file upload field
                // ✅ Bank account fields
                account_name: { type: "string" },
                account_number: { type: "string" },
                bank_name: { type: "string" },
                bank_branch: { type: "string" },
                swift_code: { type: "string" },
                iban: { type: "string" },
                currency: { type: "string" }
            }
            }
        }
        }
    },
    response: {
        201: { type: "object", properties: { success: { type: "boolean" }, data: OrganizationSchema } },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" }, missingFields: { type: "array", items: { type: "string" } } } },
        409: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, error: { type: "string" } } }
    }
};

// UPDATE Organization
export const updateOrganizationSchema = {
    description: "Update an existing organization (creator only)",
    tags: ["Organizations"],
    params: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    },
    body: {
        content: {
        "multipart/form-data": {
            schema: {
                type: "object",
                additionalProperties: false,
                properties: {
                    organization_name: { type: "string" },
                    organization_type: { type: "string" },
                    registration_number: { type: "string" },
                    email: { type: "string", format: "email" },
                    phone_number: { type: "string" },
                    location_address: { type: "string" },
                    location_city: { type: "string" },
                    location_state: { type: "string" },
                    location_country: { type: "string" },
                    postal_code: { type: "string" },
                    website_url: { type: "string" },
                    description: { type: "string" },
                    coordinates_lat: { type: "number" },
                    coordinates_lng: { type: "number" },
                    operating_hours: { type: "string" },
                    tax_id: { type: "string" },
                    logo_url: { type: "string", format: "binary" }, // file upload field
                    // ✅ Bank account fields
                    account_name: { type: "string" },
                    account_number: { type: "string" },
                    bank_name: { type: "string" },
                    bank_branch: { type: "string" },
                    swift_code: { type: "string" },
                    iban: { type: "string" },
                    currency: { type: "string" }
                }
            }
        }
        }
    },
    response: {
        200: { type: "object", properties: { success: { type: "boolean" }, data: OrganizationSchema } },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, error: { type: "string" } } }
    }
};

// LIST Organizations
export const listOrganizationsSchema = {
    description: "List verified organizations with search, filter, and pagination",
    tags: ["Organizations"],
    querystring: {
        type: "object",
        additionalProperties: false,
        properties: {
        search: { type: "string", maxLength: 100 }, // search by name, city, state
        filter: { type: "string", maxLength: 100 }, // filter by organization_type or country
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
            items: OrganizationSchema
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
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// GET Organization by ID
export const getOrganizationByIdSchema = {
    description: "Retrieve a single organization by ID",
    tags: ["Organizations"],
    params: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    },
    response: {
        200: OrganizationSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// GET User Organizations
export const getUserOrganizationsSchema = {
    description: "Retrieve organizations created by the authenticated user",
    tags: ["Organizations"],
    response: {
        200: { type: "array", items: OrganizationSchema },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// VERIFY Organization
export const verifyOrganizationSchema = {
    description: "Verify an organization (Admin only)",
    tags: ["Organizations"],
    params: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    },
    response: {
        200: { type: "object", properties: { success: { type: "boolean" }, data: OrganizationSchema } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// DELETE Organization
export const deleteOrganizationSchema = {
    description: "Delete an organization (creator only)",
    tags: ["Organizations"],
    params: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
