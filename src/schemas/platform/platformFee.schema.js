// platformFee.schema.js

// Base schema for Platform Fee
export const PlatformFeeSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        current_fee_percentage: { type: "number" },
        effective_from: { type: "string", format: "date-time" },
        history: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    old_value: { type: "number" },
                    new_value: { type: "number" },
                    changed_at: { type: "string", format: "date-time" },
                    changed_by: { type: "string" },
                    reason: { type: "string" }
                }
            }
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Get Platform Fee =====================
export const getPlatformFeeSchema = {
    description: "Retrieve the current platform fee",
    tags: ["Platform - Fee"],
    response: {
        200: PlatformFeeSchema,
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Update Platform Fee =====================
export const updatePlatformFeeSchema = {
    description: "Update the platform fee (Admin only)",
    tags: ["Platform - Fee"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["newFee"],
        properties: {
            newFee: { type: "number", minimum: 0 },
            reason: { type: "string" }
        }
    },
    response: {
        201: {
            type: "object",
            properties: {
                message: { type: "string" },
                fee: PlatformFeeSchema
            }
        },
        200: {
            type: "object",
            properties: {
                message: { type: "string" },
                fee: PlatformFeeSchema
            }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};
