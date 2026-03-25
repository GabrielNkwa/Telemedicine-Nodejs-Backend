// medications.schema.js

// ===================== Base Schema =====================
export const MedicationSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        medication_id: { type: "string" },
        organization_id: { type: "string" },
        medication_name: { type: "string" },
        generic_name: { type: "string" },
        brand_names: { type: "string" },
        drug_class: { type: "string" },
        controlled_substance_schedule: { type: "string" },
        forms_available: { type: "string" },
        strengths_available: { type: "string" },
        manufacturer: { type: "string" },
        description: { type: "string" },
        indications: { type: "string" },
        contraindications: { type: "string" },
        side_effects: { type: "string" },
        interactions: { type: "string" },
        pregnancy_category: { type: "string" },
        requires_prescription: { type: "boolean" },
        image_url: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    url: { type: "string" },
                    publicId: { type: "string" }
                }
            }
        },
        is_active: { type: "boolean" },
        created_by: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Medication =====================
export const createMedicationSchema = {
    description: "Create a new medication record",
    tags: ["Medications"],
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            required: ["medication_name", "generic_name", "organization_id"],
            properties: {
                medication_name: { type: "string" },
                generic_name: { type: "string" },
                organization_id: { type: "string" },
                brand_names: { type: "string" },
                drug_class: { type: "string" },
                controlled_substance_schedule: { type: "string" },
                forms_available: { type: "string" },
                strengths_available: { type: "string" },
                manufacturer: { type: "string" },
                description: { type: "string" },
                indications: { type: "string" },
                contraindications: { type: "string" },
                side_effects: { type: "string" },
                interactions: { type: "string" },
                pregnancy_category: { type: "string" },
                requires_prescription: { type: "boolean" },
                image: { type: "string", format: "binary" } // file upload field
            }
            }
        }
        }
    },
    response: {
        201: MedicationSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Medication =====================
export const updateMedicationSchema = {
    description: "Update an existing medication record",
    tags: ["Medications"],
    params: {
        type: "object",
        required: ["id", "organization_id"],
        properties: {
            id: { type: "string" },
            organization_id: { type: "string" }
        }
    },
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            properties: {
                medication_name: { type: "string" },
                generic_name: { type: "string" },
                brand_names: { type: "string" },
                drug_class: { type: "string" },
                controlled_substance_schedule: { type: "string" },
                forms_available: { type: "string" },
                strengths_available: { type: "string" },
                manufacturer: { type: "string" },
                description: { type: "string" },
                indications: { type: "string" },
                contraindications: { type: "string" },
                side_effects: { type: "string" },
                interactions: { type: "string" },
                pregnancy_category: { type: "string" },
                requires_prescription: { type: "boolean" },
                image: { type: "string", format: "binary" } // file upload field
            }
            }
        }
        }
    },
    response: {
        200: MedicationSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Medications (List with Pagination) =====================
export const getMedicationsSchema = {
    description: "Retrieve medications with optional search and pagination",
    tags: ["Medications"],
    querystring: {
        type: "object",
        properties: {
            search: { type: "string" },
            page: { type: "integer", minimum: 1 },
            limit: { type: "integer", minimum: 1, maximum: 100 }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                data: {
                    type: "array",
                    items: MedicationSchema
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
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Medication By ID =====================
export const getMedicationByIdSchema = {
    description: "Retrieve a single medication record by ID",
    tags: ["Medications"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
            id: { type: "string" }
        }
    },
    response: {
        200: MedicationSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Medication =====================
export const deleteMedicationSchema = {
    description: "Delete a medication record",
    tags: ["Medications"],
    params: {
        type: "object",
        required: ["id", "organization_id"],
        properties: {
            id: { type: "string" },
            organization_id: { type: "string" }
        }
    },
    response: {
        204: { type: "null" },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
