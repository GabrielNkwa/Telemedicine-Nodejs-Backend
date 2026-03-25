// Base schema for a cart item
export const CartItemSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        inventory_id: { type: "string" },
        medication_id: { type: "string" },
        quantity: { type: "integer" },
        unit_price: { type: "number" }
    }
};

// Base schema for a cart
export const CartSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        status: { type: "string", enum: ["active", "completed"] },
        items: {
        type: "array",
        items: CartItemSchema
        }
    }
};

// Add item to cart
export const addToCartSchema = {
    description: "Add a new item to the user's cart",
    tags: ["Cart"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["inventory_id", "medication_id", "quantity"],
        properties: {
        inventory_id: { type: "string" },
        medication_id: { type: "string" },
        quantity: { type: "integer", minimum: 1 }
        }
    },
    response: {
        201: CartSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Update cart item
export const updateCartItemSchema = {
    description: "Update the quantity of an item in the cart",
    tags: ["Cart"],
    params: {
        type: "object",
        properties: { itemId: { type: "string" } }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["quantity"],
        properties: {
        quantity: { type: "integer", minimum: 1 }
        }
    },
    response: {
        200: CartSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Get user cart
export const getCartSchema = {
    description: "Retrieve the active cart for the user",
    tags: ["Cart"],
    response: {
        200: CartSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Remove item from cart
export const removeFromCartSchema = {
    description: "Remove an item from the user's cart",
    tags: ["Cart"],
    params: {
        type: "object",
        properties: { itemId: { type: "string" } }
    },
    response: {
        200: CartSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
