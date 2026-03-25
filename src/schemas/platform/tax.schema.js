// tax.schema.js

// Base schema for Tax Config
export const TaxConfigSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        vat_percentage: { type: "number" },
        is_active: { type: "boolean" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Get Tax Config =====================
export const getTaxConfigSchema = {
    description: "Retrieve the current active tax configuration",
    tags: ["Platform - Tax Config"],
    response: {
        200: TaxConfigSchema,
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Update Tax Config =====================
export const updateTaxConfigSchema = {
    description: "Update the tax configuration (Admin only)",
    tags: ["Platform - Tax Config"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["newRate"],
        properties: {
            newRate: { type: "number", minimum: 0 }
        }
    },
    response: {
        201: {
            type: "object",
            properties: {
                message: { type: "string" },
                tax: TaxConfigSchema
            }
        },
        200: {
            type: "object",
            properties: {
                message: { type: "string" },
                tax: TaxConfigSchema
            }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};
