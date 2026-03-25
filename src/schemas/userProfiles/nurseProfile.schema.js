// nurseProfile.schemas.js

// ===================== Base Nurse Profile Schema =====================
export const NurseProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_type: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        specializations: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        works_under_doctor_id: { type: "string" },
        credentials_verified: { type: "boolean" },
        verified_by: { type: "string" },
        verified_at: { type: "string", format: "date-time" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Nurse Profile =====================
export const createNurseProfileSchema = {
    description: "Create a new nurse profile",
    tags: ["Nurse Profile"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["license_number", "license_type", "license_expiry_date", "years_of_experience"],
        properties: {
        license_number: { type: "string" },
        license_type: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        specializations: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        works_under_doctor_id: { type: "string" }
        }
    },
    response: {
        201: NurseProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get All Nurses =====================
export const getNursesProfileSchema = {
    description: "Retrieve all verified nurse profiles with pagination",
    tags: ["Nurse Profile"],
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
                    items: NurseProfileSchema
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

// ===================== Get Nurse Profile by User =====================
export const getNurseProfileSchema = {
    description: "Retrieve a single nurse profile by user_id",
    tags: ["Nurse Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: NurseProfileSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Nurse Profile =====================
export const updateNurseProfileSchema = {
    description: "Update nurse profile (safe fields only)",
    tags: ["Nurse Profile"],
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
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        works_under_doctor_id: { type: "string" }
        }
    },
    response: {
        200: NurseProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Nurse Profile =====================
export const verifyNurseProfileSchema = {
    description: "Verify nurse credentials (admin only)",
    tags: ["Nurse Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: NurseProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
