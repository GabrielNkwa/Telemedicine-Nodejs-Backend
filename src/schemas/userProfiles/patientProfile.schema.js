// patientProfile.schemas.js

// ===================== Base Patient Profile Schema =====================
export const PatientProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        blood_group: { type: "string" },
        height_cm: { type: "number", minimum: 0 },
        weight_kg: { type: "number", minimum: 0 },
        emergency_contact_name: { type: "string" },
        emergency_contact_phone: { type: "string" },
        emergency_contact_relationship: { type: "string" },
        insurance_provider: { type: "string" },
        insurance_policy_number: { type: "string" },
        insurance_group_number: { type: "string" },
        preferred_pharmacy_id: { type: "string" },
        primary_doctor_id: { type: "string" },
        allergies: { type: "array", items: { type: "string" } },
        chronic_conditions: { type: "array", items: { type: "string" } },
        current_medications: { type: "array", items: { type: "string" } },
        medical_history_summary: { type: "string" },
        family_medical_history: { type: "string" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Patient Profile =====================
export const createPatientProfileSchema = {
    description: "Create a new patient profile",
    tags: ["Patient Profile"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["user_id"],
        properties: {
        user_id: { type: "string" },
        blood_group: { type: "string" },
        height_cm: { type: "number", minimum: 0 },
        weight_kg: { type: "number", minimum: 0 },
        emergency_contact_name: { type: "string" },
        emergency_contact_phone: { type: "string" },
        emergency_contact_relationship: { type: "string" },
        insurance_provider: { type: "string" },
        insurance_policy_number: { type: "string" },
        insurance_group_number: { type: "string" },
        preferred_pharmacy_id: { type: "string" },
        primary_doctor_id: { type: "string" },
        allergies: { type: "array", items: { type: "string" } },
        chronic_conditions: { type: "array", items: { type: "string" } },
        current_medications: { type: "array", items: { type: "string" } },
        medical_history_summary: { type: "string" },
        family_medical_history: { type: "string" }
        }
    },
    response: {
        201: PatientProfileSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Patient Profile =====================
export const getPatientProfileSchema = {
    description: "Retrieve a patient profile by user_id",
    tags: ["Patient Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: PatientProfileSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Patient Profile =====================
export const updatePatientProfileSchema = {
    description: "Update patient profile (safe fields only)",
    tags: ["Patient Profile"],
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
        blood_group: { type: "string" },
        height_cm: { type: "number", minimum: 0 },
        weight_kg: { type: "number", minimum: 0 },
        emergency_contact_name: { type: "string" },
        emergency_contact_phone: { type: "string" },
        emergency_contact_relationship: { type: "string" },
        insurance_provider: { type: "string" },
        insurance_policy_number: { type: "string" },
        insurance_group_number: { type: "string" },
        preferred_pharmacy_id: { type: "string" },
        primary_doctor_id: { type: "string" },
        allergies: { type: "array", items: { type: "string" } },
        chronic_conditions: { type: "array", items: { type: "string" } },
        current_medications: { type: "array", items: { type: "string" } },
        medical_history_summary: { type: "string" },
        family_medical_history: { type: "string" }
        }
    },
    response: {
        200: PatientProfileSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
