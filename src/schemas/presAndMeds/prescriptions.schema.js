// prescriptions.schema.js

// ===================== Base Schema =====================
export const PrescriptionSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        prescription_id: { type: "string" },
        consultation_id: { type: "string" },
        patient_id: { type: "string" },
        prescriber_id: { type: "string" },
        prescription_date: { type: "string", format: "date-time" },
        prescription_number: { type: "string" },
        notes_for_pharmacist: { type: "string" },
        patient_instructions: { type: "string" },
        organization_id: { type: "string" },
        pharmacy_id: { type: "string" },
        status: { type: "string" },
        expires_at: { type: "string", format: "date-time" },
        pharmacist_verified_by: { type: "string" },
        pharmacist_verified_at: { type: "string", format: "date-time" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Prescription =====================
export const createPrescriptionSchema = {
    description: "Create a new prescription",
    tags: ["Prescriptions"],
    body: {
        type: "object",
        required: ["consultation_id", "patient_id", "prescription_date"],
        properties: {
            consultation_id: { type: "string" },
            patient_id: { type: "string" },
            prescription_date: { type: "string", format: "date-time" },
            prescription_number: { type: "string" },
            notes_for_pharmacist: { type: "string" },
            patient_instructions: { type: "string" },
            organization_id: { type: "string" }
        }
    },
    response: {
        201: PrescriptionSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Prescriptions =====================
export const getPrescriptionsSchema = {
    description: "Retrieve all prescriptions for a patient",
    tags: ["Prescriptions"],
    response: {
        200: {
            type: "array",
            items: PrescriptionSchema
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Prescription By ID =====================
export const getPrescriptionByIdSchema = {
    description: "Retrieve a single prescription by ID",
    tags: ["Prescriptions"],
    response: {
        200: PrescriptionSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Prescription =====================
export const updatePrescriptionSchema = {
    description: "Update an existing prescription",
    tags: ["Prescriptions"],
    body: {
        type: "object",
        properties: {
            consultation_id: { type: "string" },
            patient_id: { type: "string" },
            prescription_date: { type: "string", format: "date-time" },
            prescription_number: { type: "string" },
            notes_for_pharmacist: { type: "string" },
            patient_instructions: { type: "string" },
            organization_id: { type: "string" }
        }
    },
    response: {
        200: PrescriptionSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Prescription =====================
export const deletePrescriptionSchema = {
    description: "Delete a prescription",
    tags: ["Prescriptions"],
    response: {
        204: { type: "null" },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Prescription =====================
export const verifyPrescriptionSchema = {
    description: "Pharmacist verification of a prescription",
    tags: ["Prescriptions"],
    response: {
        200: PrescriptionSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
