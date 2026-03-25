// presItems.schema.js

// ===================== Base Schema =====================
export const PrescriptionItemSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        prescription_item_id: { type: "string" },
        prescription_id: { type: "string" },
        medication_id: { type: "string" },
        medication_name: { type: "string" },
        dosage: { type: "string" },
        form: { type: "string" },
        quantity: { type: "number" },
        quantity_unit: { type: "string" },
        frequency: { type: "string" },
        duration_days: { type: "number" },
        route: { type: "string" },
        instructions: { type: "string" },
        is_generic_allowed: { type: "boolean" },
        is_dispensed: { type: "boolean" },
        dispensed_at: { type: "string", format: "date-time" },
        dispensed_quantity: { type: "number" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Prescription Item =====================
export const createPrescriptionItemSchema = {
    description: "Create a new prescription item",
    tags: ["Prescription Items"],
    params: {
        type: "object",
        required: ["prescription_id"],
        properties: {
            prescription_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["medication_id", "dosage", "quantity", "frequency", "duration_days"],
        properties: {
            medication_id: { type: "string" },
            medication_name: { type: "string" },
            dosage: { type: "string" },
            form: { type: "string" },
            quantity: { type: "number", minimum: 1 },
            quantity_unit: { type: "string" },
            frequency: { type: "string" },
            duration_days: { type: "number", minimum: 1 },
            route: { type: "string" },
            instructions: { type: "string" },
            is_generic_allowed: { type: "boolean" }
        }
    },
    response: {
        201: PrescriptionItemSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Prescription Items =====================
export const getPrescriptionItemsSchema = {
    description: "Retrieve all items for a prescription",
    tags: ["Prescription Items"],
    params: {
        type: "object",
        required: ["prescription_id"],
        properties: {
            prescription_id: { type: "string" }
        }
    },
    response: {
        200: {
            type: "array",
            items: PrescriptionItemSchema
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Prescription Item By ID =====================
export const getPrescriptionItemByIdSchema = {
    description: "Retrieve a single prescription item by ID",
    tags: ["Prescription Items"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
            id: { type: "string" }
        }
    },
    response: {
        200: PrescriptionItemSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Prescription Item =====================
export const updatePrescriptionItemSchema = {
    description: "Update an existing prescription item",
    tags: ["Prescription Items"],
    params: {
        type: "object",
        required: ["id", "prescription_id"],
        properties: {
            id: { type: "string" },
            prescription_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
            medication_id: { type: "string" },
            medication_name: { type: "string" },
            dosage: { type: "string" },
            form: { type: "string" },
            quantity: { type: "number", minimum: 1 },
            quantity_unit: { type: "string" },
            frequency: { type: "string" },
            duration_days: { type: "number", minimum: 1 },
            route: { type: "string" },
            instructions: { type: "string" },
            is_generic_allowed: { type: "boolean" }
        }
    },
    response: {
        200: PrescriptionItemSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Prescription Item =====================
export const deletePrescriptionItemSchema = {
    description: "Delete a prescription item",
    tags: ["Prescription Items"],
    params: {
        type: "object",
        required: ["id", "prescription_id"],
        properties: {
            id: { type: "string" },
            prescription_id: { type: "string" }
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

// ===================== Dispense Prescription Item =====================
export const dispensePrescriptionItemSchema = {
    description: "Pharmacist dispensing verification of a prescription item",
    tags: ["Prescription Items"],
    params: {
        type: "object",
        required: ["id", "prescription_id"],
        properties: {
            id: { type: "string" },
            prescription_id: { type: "string" }
        }
    },
    body: {
        type: "object",
        properties: {
            dispensed_quantity: { type: "number", minimum: 1 }
        }
    },
    response: {
        200: PrescriptionItemSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
