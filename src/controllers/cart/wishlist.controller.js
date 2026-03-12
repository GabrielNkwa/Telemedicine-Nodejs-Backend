import Wishlist from "../../models/cart/wishlist.model.js";

// ADD item to wishlist
export const addToWishlist = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { medication_id, inventory_id } = request.body;

        if (!medication_id) {
            return reply.code(400).send({ error: "medication_id is required" });
        }

        let wishlist = await Wishlist.findOne({ user_id: userId });
        if (!wishlist) {
            wishlist = new Wishlist({ user_id: userId, items: [] });
        }

        wishlist.items.push({ medication_id, inventory_id });
        await wishlist.save();

        return reply.code(201).send(wishlist);
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};

// GET user wishlist
export const getWishlist = async (request, reply) => {
    try {
        const userId = request.user._id;
        const wishlist = await Wishlist.findOne({ user_id: userId }).populate("items.medication_id");
        
        if (!wishlist) {
            return reply.code(404).send({ error: "Wishlist not found" });
        }
        return wishlist;
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};

// REMOVE item from wishlist
export const removeFromWishlist = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { itemId } = request.params;

        const wishlist = await Wishlist.findOne({ user_id: userId });
        if (!wishlist) {
            return reply.code(404).send({ error: "Wishlist not found" });
        }

        wishlist.items = wishlist.items.filter(item => item._id.toString() !== itemId);
        await wishlist.save();

        return reply.send(wishlist);
    } catch (err) {
        request.log.error(err);
        return reply.code(500).send({ error: "Internal server error" });
    }
};
