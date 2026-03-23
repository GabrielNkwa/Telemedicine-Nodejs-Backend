// orderItems.schemas.js

// Base schema for an Order Item
export const OrderItemSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        order_id: { type: "string" },
        pharmacy_id: { type: "string" },
        customer_id: { type: "string" },
        medication_id: { type: "string" },
        product_name: { type: "string" },
        quantity: { type: "integer" },
        unit_price: { type: "number" },
        total_price: { type: "number" },
        status: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== User Order Items =====================
export const getUserOrderItemsSchema = {
    description: "Retrieve order items for the authenticated user",
    tags: ["Order Items - User"],
    querystring: {
        type: "object",
        properties: {
        orderId: { type: "string" },
        status: { type: "string" }
        }
    },
    response: {
        200: {
        type: "array",
        items: OrderItemSchema
        },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Organization Order Items =====================
export const getOrganizationOrderItemsSchema = {
    description: "Retrieve order items for an organization (pharmacy)",
    tags: ["Order Items - Organization"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" }
        },
        required: ["organization_id"]
    },
    querystring: {
        type: "object",
        properties: {
        orderId: { type: "string" },
        status: { type: "string" }
        }
    },
    response: {
        200: {
        type: "array",
        items: OrderItemSchema
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Update Organization Order Item =====================
export const updateOrderItemSchema = {
    description: "Update an order item (organization only, with permission check)",
    tags: ["Order Items - Organization"],
    params: {
        type: "object",
        properties: {
        itemId: { type: "string" },
        organization_id: { type: "string" }
        },
        required: ["itemId", "organization_id"]
    },
    body: {
        type: "object",
        properties: {
        status: { type: "string" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            item: OrderItemSchema
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};
