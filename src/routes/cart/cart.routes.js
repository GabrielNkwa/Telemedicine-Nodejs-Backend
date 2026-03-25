import * as cartController from "../../controllers/cart/cart.controller.js";
import * as wishlistController from "../../controllers/cart/wishlist.controller.js";
import * as cartSchema from "../../schemas/cart/cart.schema.js"
import * as wishlistSchema from "../../schemas/cart/wishlist.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";

export default async function cartRoutes(fastify, options) {
    const redis = options.redis;

    // ADD item to cart
    fastify.post("/cart/add", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: cartSchema.addToCartSchema
    }, async (request, reply) => {
        const result = await cartController.addToCart(request, reply);
        
        try {
            await redis.del(`cart:${request.user._id}`);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed during cart add");
        }
        
        return result;
    });

    // GET Cart (cache enabled)
    fastify.get("/cart/user", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: cartSchema.getCartSchema
    }, async (request, reply) => {
        const cacheKey = `cart:${request.user._id}`;

        let cachedCart;
        try {
            cachedCart = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedCart) {
            request.log.debug({ cacheKey }, "Cache hit for cart");
            return reply.code(200).send(JSON.parse(cachedCart));
        }

        const cart = await cartController.getCart(request, reply);
        if (reply.sent || !cart) return;

        try {
            await redis.set(cacheKey, JSON.stringify(cart), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return cart;
    });

    // UPDATE item quantity
    fastify.put("/cart/item/:itemId/update", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: cartSchema.updateCartItemSchema
    }, async (request, reply) => {
        const result = await cartController.updateCartItem(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`cart:${request.user._id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during cart update");
            }
        }
        return result;
    });

    // REMOVE item
    fastify.delete("/cart/item/:itemId/delete", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: cartSchema.removeFromCartSchema
    }, async (request, reply) => {
        const result = await cartController.removeFromCart(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`cart:${request.user._id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during cart delete");
            }
        }
        return result;
    });

    // WISHLIST ROUTES
    fastify.post("/wishlist/add", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: wishlistSchema.addToWishlistSchema
    }, async (request, reply) => {
        const result = await wishlistController.addToWishlist(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`wishlist:${request.user._id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during wishlist add");
            }
        }
        return result;
    });

    // GET Wishlist (cache enabled)
    fastify.get("/wishlist/user", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: wishlistSchema.getWishlistSchema
    }, async (request, reply) => {
        const cacheKey = `wishlist:${request.user._id}`;

        let cachedWishlist;
        try {
            cachedWishlist = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedWishlist) {
            request.log.debug({ cacheKey }, "Cache hit for wishlist");
            return reply.code(200).send(JSON.parse(cachedWishlist));
        }

        const wishlist = await wishlistController.getWishlist(request, reply);
        if (reply.sent || !wishlist) return;

        try {
            await redis.set(cacheKey, JSON.stringify(wishlist), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return wishlist;
    });

    fastify.delete("/wishlist/item/:itemId", {
        preHandler: [fastify.authenticate, checkActiveRole, checkUserProfile, dataAccessLogger],
        schema: wishlistSchema.removeFromWishlistSchema
    }, async (request, reply) => {
        const result = await wishlistController.removeFromWishlist(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`wishlist:${request.user._id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during wishlist delete");
            }
        }
        return result;
    });
}
