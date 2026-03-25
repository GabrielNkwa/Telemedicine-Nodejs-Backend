// counselorProfile.schemas.js

// ===================== Base Counselor Profile Schema =====================
export const CounselorProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_type: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        specializations: { type: "array", items: { type: "string" } },
        approach_methods: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        treats_age_groups: { type: "array", items: { type: "string" } },
        consultation_fee: { type: "number", minimum: 0 },
        consultation_duration_minutes: { type: "integer", minimum: 0 },
        languages_spoken: { type: "array", items: { type: "string" } },
        credentials_verified: { type: "boolean" },
        verified_by: { type: "string" },
        verified_at: { type: "string", format: "date-time" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Counselor Profile =====================
export const createCounselorProfileSchema = {
    description: "Create a new counselor profile",
    tags: ["Counselor Profile"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["user_id", "license_number", "license_type", "license_expiry_date", "years_of_experience", "consultation_fee"],
        properties: {
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_type: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        specializations: { type: "array", items: { type: "string" } },
        approach_methods: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        treats_age_groups: { type: "array", items: { type: "string" } },
        consultation_fee: { type: "number", minimum: 0 },
        consultation_duration_minutes: { type: "integer", minimum: 0 },
        languages_spoken: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        201: CounselorProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get All Counselors with Pagination =====================
export const getCounselorsProfileSchema = {
    description: "Retrieve all verified counselor profiles with pagination",
    tags: ["Counselor Profile"],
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
                    items: CounselorProfileSchema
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

// ===================== Get Counselor Profile by User =====================
export const getCounselorProfileSchema = {
    description: "Retrieve a single counselor profile by user_id",
    tags: ["Counselor Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: CounselorProfileSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Counselor Profile =====================
export const updateCounselorProfileSchema = {
    description: "Update counselor profile (safe fields only)",
    tags: ["Counselor Profile"],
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
        specializations: { type: "array", items: { type: "string" } },
        approach_methods: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        treats_age_groups: { type: "array", items: { type: "string" } },
        consultation_fee: { type: "number", minimum: 0 },
        consultation_duration_minutes: { type: "integer", minimum: 0 },
        languages_spoken: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        200: CounselorProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Counselor Profile =====================
export const verifyCounselorProfileSchema = {
    description: "Verify counselor credentials (admin only)",
    tags: ["Counselor Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: CounselorProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
