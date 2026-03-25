// Base schema for an insurance claim
export const InsuranceClaimSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        provider_id: { type: "string" },
        patient_id: { type: "string" },
        appointment_id: { type: "string" },
        insurance_provider_id: { type: "string" },
        claim_status: { type: "string", enum: ["pending", "approved", "denied", "processing"] },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

// Create Claim
export const createClaimSchema = {
    description: "Create a new insurance claim (provider only)",
    tags: ["Insurance Claims"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["provider_id", "appointment_id", "patient_id", "insurance_provider_id"],
        properties: {
        provider_id: { type: "string" },
        appointment_id: { type: "string" },
        patient_id: { type: "string" },
        insurance_provider_id: { type: "string" }
        }
    },
    response: {
        201: InsuranceClaimSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Get Patient Claims
export const getPatientClaimsSchema = {
    description: "Retrieve all insurance claims for a patient",
    tags: ["Insurance Claims"],
    params: {
        type: "object",
        properties: { patient_id: { type: "string" } }
    },
    response: {
        200: {
        type: "array",
        items: InsuranceClaimSchema
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Get Claim by ID
export const getClaimByIdSchema = {
    description: "Retrieve a single insurance claim by ID",
    tags: ["Insurance Claims"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    response: {
        200: InsuranceClaimSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Update Claim Status
export const updateClaimStatusSchema = {
    description: "Update the status of an insurance claim (Admin only)",
    tags: ["Insurance Claims"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["claim_status"],
        properties: {
        claim_status: { type: "string", enum: ["pending", "approved", "denied", "processing"] }
        }
    },
    response: {
        200: InsuranceClaimSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};
