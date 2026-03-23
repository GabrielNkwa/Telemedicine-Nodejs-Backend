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
        type: "object",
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
        "website_url",
        "description",
        "coordinates_lat",
        "coordinates_lng",
        "operating_hours",
        "tax_id"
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
            tax_id: { type: "string" }
        }
    },
    response: {
        201: { type: "object", properties: { success: { type: "boolean" }, data: OrganizationSchema } },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" }, missingFields: { type: "array", items: { type: "string" } } } },
        409: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, error: { type: "string" } } }
    }
};

// LIST Organizations
export const listOrganizationsSchema = {
    description: "List all verified organizations",
    tags: ["Organizations"],
    response: {
        200: { type: "array", items: OrganizationSchema },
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
        type: "object",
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
        tax_id: { type: "string" }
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
