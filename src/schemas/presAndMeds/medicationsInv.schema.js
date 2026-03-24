// medicationsInv.schema.js

// ===================== Base Schema =====================
export const MedicationInventorySchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        inventory_id: { type: "string" },
        organization_id: { type: "string" },
        medication_id: { type: "string" },
        batch_number: { type: "string" },
        quantity_in_stock: { type: "number" },
        unit_price: { type: "number" },
        cost_price: { type: "number" },
        expiry_date: { type: "string", format: "date-time" },
        supplier: { type: "string" },
        reorder_level: { type: "number" },
        reorder_quantity: { type: "number" },
        location_in_pharmacy: { type: "string" },
        status: { type: "string" },
        last_restocked_at: { type: "string", format: "date-time" },
        created_by: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Inventory =====================
export const createInventorySchema = {
    description: "Create a new medication inventory record",
    tags: ["Medication Inventory"],
    body: {
        type: "object",
        required: ["medication_id", "quantity_in_stock", "unit_price", "expiry_date"],
        properties: {
            medication_id: { type: "string" },
            batch_number: { type: "string" },
            quantity_in_stock: { type: "number", minimum: 0 },
            unit_price: { type: "number", minimum: 0 },
            cost_price: { type: "number", minimum: 0 },
            expiry_date: { type: "string", format: "date-time" },
            supplier: { type: "string" },
            reorder_level: { type: "number", minimum: 0 },
            reorder_quantity: { type: "number", minimum: 0 },
            location_in_pharmacy: { type: "string" },
            status: { type: "string" },
            last_restocked_at: { type: "string", format: "date-time" }
        }
    },
    response: {
        201: MedicationInventorySchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Inventories =====================
export const getInventoriesSchema = {
    description: "Retrieve all inventories for an organization",
    tags: ["Medication Inventory"],
    response: {
        200: {
            type: "array",
            items: MedicationInventorySchema
        },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Inventory By ID =====================
export const getInventoryByIdSchema = {
    description: "Retrieve a single inventory record by ID",
    tags: ["Medication Inventory"],
    response: {
        200: MedicationInventorySchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Inventory =====================
export const updateInventorySchema = {
    description: "Update an existing inventory record",
    tags: ["Medication Inventory"],
    body: {
        type: "object",
        properties: {
            batch_number: { type: "string" },
            quantity_in_stock: { type: "number", minimum: 0 },
            unit_price: { type: "number", minimum: 0 },
            cost_price: { type: "number", minimum: 0 },
            expiry_date: { type: "string", format: "date-time" },
            supplier: { type: "string" },
            reorder_level: { type: "number", minimum: 0 },
            reorder_quantity: { type: "number", minimum: 0 },
            location_in_pharmacy: { type: "string" },
            status: { type: "string" },
            last_restocked_at: { type: "string", format: "date-time" }
        }
    },
    response: {
        200: MedicationInventorySchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Inventory =====================
export const deleteInventorySchema = {
    description: "Delete an inventory record",
    tags: ["Medication Inventory"],
    response: {
        204: { type: "null" },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
