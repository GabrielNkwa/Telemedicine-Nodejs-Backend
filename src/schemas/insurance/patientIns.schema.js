// Base schema for a patient insurance record
export const PatientInsuranceSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        patient_id: { type: "string" },
        insurance_provider_id: { type: "string" },
        policy_holder_name: { type: "string" },
        policy_holder_relationship: { 
        type: "string", 
        enum: ["self", "spouse", "parent", "child", "other"] 
        },
        policy_start_date: { type: "string", format: "date-time" },
        policy_end_date: { type: "string", format: "date-time" },
        is_primary: { type: "boolean" },
        copay_amount: { type: "number" },
        deductible_amount: { type: "number" },
        deductible_met_amount: { type: "number" },
        out_of_pocket_max: { type: "number" },
        out_of_pocket_spent: { type: "number" },
        coverage_details: { type: "string" },
        is_verified: { type: "boolean" },
        verified_at: { type: "string", format: "date-time" },
        insurance_card_front_url: {
            type: "object",
            properties: {
                url: { type: "string" },
                publicId: { type: "string" }
            }
        },
        insurance_card_back_url: {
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

// CREATE Insurance
export const createInsuranceSchema = {
    description: "Create a new patient insurance record (Patients only)",
    tags: ["Patient Insurance"],
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            required: ["insurance_provider_id", "policy_holder_name", "policy_holder_relationship"],
            properties: {
                insurance_provider_id: { type: "string" },
                policy_holder_name: { type: "string" },
                policy_holder_relationship: PatientInsuranceSchema.properties.policy_holder_relationship,
                policy_start_date: { type: "string", format: "date-time" },
                policy_document: { type: "string", format: "binary" } // optional file upload
            }
            }
        }
        }
    },
    response: {
        201: PatientInsuranceSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// UPDATE Insurance
export const updateInsuranceSchema = {
    description: "Update an existing patient insurance record (Patients or Admins)",
    tags: ["Patient Insurance"],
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
                policy_holder_name: { type: "string" },
                policy_holder_relationship: PatientInsuranceSchema.properties.policy_holder_relationship,
                policy_start_date: { type: "string", format: "date-time" },
                policy_end_date: { type: "string", format: "date-time" },
                is_primary: { type: "boolean" },
                copay_amount: { type: "number" },
                deductible_amount: { type: "number" },
                deductible_met_amount: { type: "number" },
                out_of_pocket_max: { type: "number" },
                out_of_pocket_spent: { type: "number" },
                coverage_details: { type: "string" },
                is_verified: { type: "boolean" },
                verified_at: { type: "string", format: "date-time" },
                policy_document: { type: "string", format: "binary" } // optional file upload
            }
            }
        }
        }
    },
    response: {
        200: PatientInsuranceSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};


// GET Patient Insurance
export const getPatientInsuranceSchema = {
    description: "Retrieve all insurance records for a patient",
    tags: ["Patient Insurance"],
    params: {
        type: "object",
        properties: { patient_id: { type: "string" } }
    },
    response: {
        200: {
        type: "array",
        items: PatientInsuranceSchema
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// DELETE Insurance
export const deleteInsuranceSchema = {
    description: "Delete a patient insurance record (Admin only)",
    tags: ["Patient Insurance"],
    params: {
        type: "object",
        properties: { id: { type: "string" }, patient_id: { type: "string" } }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
