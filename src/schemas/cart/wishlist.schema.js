// Base schema for a wishlist item
export const WishlistItemSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        medication_id: { type: "string" },
        inventory_id: { type: "string" }
    }
};

// Base schema for a wishlist
export const WishlistSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        items: {
        type: "array",
        items: WishlistItemSchema
        }
    }
};

// Add item to wishlist
export const addToWishlistSchema = {
    description: "Add a new item to the user's wishlist",
    tags: ["Wishlist"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["medication_id"],
        properties: {
        medication_id: { type: "string" },
        inventory_id: { type: "string" }
        }
    },
    response: {
        201: WishlistSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Get user wishlist
export const getWishlistSchema = {
    description: "Retrieve the wishlist for the user",
    tags: ["Wishlist"],
    response: {
        200: WishlistSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Remove item from wishlist
export const removeFromWishlistSchema = {
    description: "Remove an item from the user's wishlist",
    tags: ["Wishlist"],
    params: {
        type: "object",
        properties: { itemId: { type: "string" } }
    },
    response: {
        200: WishlistSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
