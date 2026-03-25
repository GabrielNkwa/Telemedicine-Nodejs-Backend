// orgDeliveryFee.schema.js

// ===================== Base Schema =====================
export const OrgDeliveryFeeSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        organization_id: { type: "string" },
        amount: { type: "number" },
        currency: { type: "string" },
        is_active: { type: "boolean" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Get Org Delivery Fee =====================
export const getOrgDeliveryFeeSchema = {
    description: "Retrieve the current active delivery fee for an organization",
    tags: ["Organization - Delivery Fee"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string", minLength: 24, maxLength: 24 }
        },
        required: ["organization_id"]
    },
    response: {
        200: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" },
                data: OrgDeliveryFeeSchema
            },
        },
        404: { 
            type: "object", 
            properties: { 
                success: { type: "boolean" },
                message: { type: "string" } 
            } 
        },
        500: { 
            type: "object", 
            properties: { 
                success: { type: "boolean" },
                message: { type: "string" }, 
                // error: { type: "object" } 
            } 
        }
    }
};

// ===================== Create Org Delivery Fee =====================
export const createOrgDeliveryFeeSchema = {
    description: "Create a new delivery fee for an organization (Org Admin only)",
    tags: ["Organization - Delivery Fee"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string", minLength: 24, maxLength: 24 }
        },
        required: ["organization_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["newFee"],
        properties: {
        newFee: { type: "number", minimum: 0 },
        // currency: { type: "string", default: "NGN" }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: OrgDeliveryFeeSchema
        }
        },
        400: {
        type: "object",
        properties: {
            error: { type: "string" }
        }
        },
        403: {
        type: "object",
        properties: {
            error: { type: "string" }
        }
        },
        500: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" }
        }
        }
    }
};

// ===================== Update Org Delivery Fee =====================
export const updateOrgDeliveryFeeSchema = {
    description: "Update the delivery fee for an organization (Org Admin only)",
    tags: ["Organization - Delivery Fee"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string", minLength: 24, maxLength: 24 }
        },
        required: ["organization_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["newFee"],
        properties: {
        newFee: { type: "number", minimum: 0 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: OrgDeliveryFeeSchema
        }
        },
        404: {
        type: "object",
        properties: {
            error: { type: "string" }
        }
        },
        403: {
        type: "object",
        properties: {
            error: { type: "string" }
        }
        },
        500: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" }
        }
        }
    }
};

// ===================== Deactivate Org Delivery Fee =====================
export const deactivateOrgDeliveryFeeSchema = {
    description: "Deactivate the current delivery fee for an organization (Org Admin only)",
    tags: ["Organization - Delivery Fee"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string", minLength: 24, maxLength: 24 }
        },
        required: ["organization_id"]
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: OrgDeliveryFeeSchema
        }
        },
        404: { 
            type: "object", 
            properties: { 
                success: { type: "boolean" },
                message: { type: "string" } 
            } 
        },
        403: { 
            type: "object", properties: { 
                success: { type: "boolean" },
                message: { type: "string" },
                error: { type: "string" } 
            } },
        500: { 
            type: "object", properties: { 
                success: { type: "boolean" },
                message: { type: "string" }, 
                error: { type: "object" } 
            } }
    }
};
