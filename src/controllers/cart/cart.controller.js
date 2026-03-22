import mongoose from "mongoose";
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

        // Convert to ObjectId safely
        let inventoryObjectId;
        try {
            inventoryObjectId = new mongoose.Types.ObjectId(inventory_id);
        } catch (err) {
            return reply.code(400).send({ error: "Invalid inventory_id format" });
        }

        // 🔑 Check inventory status using ObjectId
        const inventory = await MedicationInventory.findOne({ 
            _id: inventoryObjectId, 
            medication_id 
        });

        if (!inventory) {
            return reply.code(404).send({ error: "Medication inventory not found" });
        }
        const inventory_unit_price = inventory.unit_price;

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

        let cart = await Cart.findOne({ 
            user_id: userId, 
            status: "active" 
        });

        if (!cart) {
            cart = new Cart({ user_id: userId, items: [], status: "active" });
        }

        // 🔑 Stop if item already exists
        const existingItem = cart.items.find(
            item => item.inventory_id.toString() === inventoryObjectId.toString()
        );

        if (existingItem) {
            return reply.code(400).send({ error: "Item already exists in cart" });
        }

        cart.items.push({ 
            inventory_id: inventory._id, 
            medication_id, 
            quantity, 
            unit_price: inventory_unit_price 
        });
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

        // 🔑 Check against inventory stock
        const inventory = await MedicationInventory.findById(item.inventory_id);
        if (!inventory) {
            return reply.code(404).send({ error: "Medication inventory not found" });
        }

        if (!["in_stock", "low_stock"].includes(inventory.status) || inventory.quantity_in_stock <= 0) {
            return reply.code(400).send({ error: "Medication is not available for purchase" });
        }

        if (quantity > inventory.quantity_in_stock) {
            return reply.code(400).send({ error: "Requested quantity exceeds available stock" });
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
