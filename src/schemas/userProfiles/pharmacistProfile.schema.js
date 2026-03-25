// pharmacistProfile.schemas.js

// ===================== Base Pharmacist Profile Schema =====================
export const PharmacistProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        pharmacy_organization_id: { type: "string" },
        specializations: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        can_prescribe: { type: "boolean" },
        credentials_verified: { type: "boolean" },
        verified_by: { type: "string" },
        verified_at: { type: "string", format: "date-time" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Pharmacist Profile =====================
export const createPharmacistProfileSchema = {
    description: "Create a new pharmacist profile",
    tags: ["Pharmacist Profile"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["user_id", "license_number", "license_expiry_date", "pharmacy_organization_id", "years_of_experience"],
        properties: {
        user_id: { type: "string" },
        license_number: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        pharmacy_organization_id: { type: "string" },
        specializations: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        certifications: { type: "array", items: { type: "string" } },
        can_prescribe: { type: "boolean" }
        }
    },
    response: {
        201: PharmacistProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get All Pharmacists =====================
export const getPharmacistsProfileSchema = {
    description: "Retrieve all verified pharmacist profiles with pagination",
    tags: ["Pharmacist Profile"],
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
                items: PharmacistProfileSchema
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

// ===================== Get Pharmacist Profile by User =====================
export const getPharmacistProfileSchema = {
    description: "Retrieve a single pharmacist profile by user_id",
    tags: ["Pharmacist Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: PharmacistProfileSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Pharmacist Profile =====================
export const updatePharmacistProfileSchema = {
    description: "Update pharmacist profile (safe fields only)",
    tags: ["Pharmacist Profile"],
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
        can_prescribe: { type: "boolean" }
        }
    },
    response: {
        200: PharmacistProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Pharmacist Profile =====================
export const verifyPharmacistProfileSchema = {
    description: "Verify pharmacist credentials (admin only)",
    tags: ["Pharmacist Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: PharmacistProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
