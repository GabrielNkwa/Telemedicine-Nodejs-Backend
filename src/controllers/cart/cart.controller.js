import Cart from "../../models/cart/cart.model.js";
import MedicationInventory from "../../models/presAndMeds/medicationInv.model.js"

// CREATE or ADD item to cart
export const addToCart = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { inventory_id, medication_id, quantity, unit_price } = request.body;

        if (!inventory_id || !medication_id || !quantity || !unit_price) {
            return reply.code(400).send({ error: "Missing required fields" });
        }

        if (quantity < 1) {
            return reply.code(400).send({ error: "Quantity must be at least 1" });
        }

        // 🔑 Check inventory status
        const inventory = await MedicationInventory.findOne({ 
            inventory_id, 
            medication_id 
        });

        if (!inventory) {
            return reply.code(404).send({ error: "Medication inventory not found" });
        }

        // Only allow if status is in_stock or low_stock AND quantity_in_stock > 0
        if (
            !["in_stock", "low_stock"].includes(inventory.status) ||
            inventory.quantity_in_stock <= 0
        ) {
            return reply.code(400).send({ error: "Medication is not available for purchase" });
        }

        // Also check requested quantity doesn’t exceed available stock
        if (quantity > inventory.quantity_in_stock) {
            return reply.code(400).send({ error: "Requested quantity exceeds available stock" });
        }

        let cart = await Cart.findOne({ user_id: userId, status: "active" });
        if (!cart) {
            cart = new Cart({ user_id: userId, items: [], status: "active" });
        }

        cart.items.push({ inventory_id, medication_id, quantity, unit_price });
        await cart.save();

        return reply.code(201).send(cart);
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};

// UPDATE item in cart
export const updateCartItem = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { itemId } = request.params;
        const { quantity } = request.body;

        if (!quantity || quantity < 1) {
            return reply.code(400).send({ error: "Quantity must be at least 1" });
        }

        const cart = await Cart.findOne({ user_id: userId, status: "active" });
        if (!cart) {
            return reply.code(404).send({ error: "Cart not found" });
        }

        const item = cart.items.id(itemId);
        if (!item) {
            return reply.code(404).send({ error: "Cart item not found" });
        }

        // Ownership check is implicit since we query by user_id
        item.quantity = quantity;
        await cart.save();

        return reply.send(cart);
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};

// GET user cart
export const getCart = async (request, reply) => {
    try {
        const userId = request.user._id;

        const cart = await Cart.findOne({ user_id: userId, status: "active" }).populate("items.medication_id");
        
        if (!cart) {
            return reply.code(404).send({ error: "Cart not found" });
        }
        return cart;
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};

// REMOVE item from cart
export const removeFromCart = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { itemId } = request.params;

        const cart = await Cart.findOne({ user_id: userId, status: "active" });
        if (!cart) {
            return reply.code(404).send({ error: "Cart not found" });
        }

        cart.items = cart.items.filter(item => item._id.toString() !== itemId);
        await cart.save();

        return reply.send(cart);
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};
