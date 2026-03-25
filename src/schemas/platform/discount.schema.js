// discount.schemas.js

// Base schema for Discount
export const DiscountSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        code: { type: "string" },
        description: { type: "string" },
        discount_type: { type: "string", enum: ["percentage", "fixed"] },
        value: { type: "number" },
        start_date: { type: "string", format: "date-time" },
        end_date: { type: "string", format: "date-time" },
        is_active: { type: "boolean" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Get Discount by Code =====================
export const getDiscountByCodeSchema = {
    description: "Retrieve an active discount by code",
    tags: ["Platform - Discounts"],
    params: {
        type: "object",
        properties: { code: { type: "string" } },
        required: ["code"]
    },
    response: {
        200: DiscountSchema,
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Upsert Discount =====================
export const upsertDiscountSchema = {
    description: "Create or update a discount (Admin only)",
    tags: ["Platform - Discounts"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["code", "discount_type", "value"],
        properties: {
        code: { type: "string" },
        description: { type: "string" },
        discount_type: { type: "string", enum: ["percentage", "fixed"] },
        value: { type: "number", minimum: 0 },
        start_date: { type: "string", format: "date-time" },
        end_date: { type: "string", format: "date-time" }
        },
        if: {
        properties: {
            discount_type: { const: "percentage" }
        }
        },
        then: {
        properties: {
            value: { type: "number", minimum: 0, maximum: 100 }
        }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            message: { type: "string" },
            discount: DiscountSchema
        }
        },
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            discount: DiscountSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Deactivate Discount =====================
export const deactivateDiscountSchema = {
    description: "Deactivate a discount by code (Admin only)",
    tags: ["Platform - Discounts"],
    params: {
        type: "object",
        properties: { code: { type: "string" } },
        required: ["code"]
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            discount: DiscountSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};
