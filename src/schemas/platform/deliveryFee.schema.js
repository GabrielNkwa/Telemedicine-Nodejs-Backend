// deliveryFee.schema.js

// Base schema for Delivery Fee
export const DeliveryFeeSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        amount: { type: "number" },
        currency: { type: "string" },
        is_active: { type: "boolean" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Get Delivery Fee =====================
export const getDeliveryFeeSchema = {
    description: "Retrieve the current active delivery fee",
    tags: ["Platform - Delivery Fee"],
    response: {
        200: DeliveryFeeSchema,
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Update Delivery Fee =====================
export const updateDeliveryFeeSchema = {
    description: "Update the current delivery fee (Admin only)",
    tags: ["Platform - Delivery Fee"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["newFee"],
        properties: {
        newFee: { type: "number", minimum: 0 }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            message: { type: "string" },
            fee: DeliveryFeeSchema
        }
        },
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            fee: DeliveryFeeSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};
