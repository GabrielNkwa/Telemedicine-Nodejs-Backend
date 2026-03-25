// socialWorkerProfile.schemas.js

// ===================== Base Social Worker Profile Schema =====================
export const SocialWorkerProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_type: { type: "string" },
        areas_of_focus: { type: "array", items: { type: "string" } },
        languages_spoken: { type: "array", items: { type: "string" } },
        service_regions: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        organization_id: { type: "string" },
        credentials_verified: { type: "boolean" },
        verified_by: { type: "string" },
        verified_at: { type: "string", format: "date-time" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Social Worker Profile =====================
export const createSocialWorkerProfileSchema = {
    description: "Create a new social worker profile",
    tags: ["Social Worker Profile"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["user_id", "years_of_experience"],
        properties: {
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_type: { type: "string" },
        areas_of_focus: { type: "array", items: { type: "string" } },
        languages_spoken: { type: "array", items: { type: "string" } },
        service_regions: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        organization_id: { type: "string" }
        }
    },
    response: {
        201: SocialWorkerProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get All Social Workers =====================
export const getSocialWorkersProfileSchema = {
    description: "Retrieve all verified social worker profiles with pagination",
    tags: ["Social Worker Profile"],
    querystring: {
        type: "object",
        properties: {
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
                    items: SocialWorkerProfileSchema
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
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Social Worker Profile by User =====================
export const getSocialWorkerProfileSchema = {
    description: "Retrieve a single social worker profile by user_id",
    tags: ["Social Worker Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: SocialWorkerProfileSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Social Worker Profile =====================
export const updateSocialWorkerProfileSchema = {
    description: "Update social worker profile (safe fields only)",
    tags: ["Social Worker Profile"],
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
        license_number: { type: "string" },
        license_type: { type: "string" },
        areas_of_focus: { type: "array", items: { type: "string" } },
        languages_spoken: { type: "array", items: { type: "string" } },
        service_regions: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        organization_id: { type: "string" }
        }
    },
    response: {
        200: SocialWorkerProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Social Worker Profile =====================
export const verifySocialWorkerProfileSchema = {
    description: "Verify social worker credentials (admin only)",
    tags: ["Social Worker Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: SocialWorkerProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
