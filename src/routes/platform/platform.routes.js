import * as platformFeeController from "../../controllers/platform/platformFee.controller.js";
import * as deliveryFeeController from "../../controllers/platform/deliveryFee.controller.js";
import * as taxConfigController from "../../controllers/platform/tax.controller.js";
import * as discountController from "../../controllers/platform/discount.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js"
import * as deliverFeeSchema from "../../schemas/platform/deliveryFee.schema.js"
import * as discountSchema from "../../schemas/platform/discount.schema.js"
import * as platformFeeSchema from "../../schemas/platform/platformFee.schema.js"
import * as taxConfigSchema from "../../schemas/platform/tax.schema.js"

export default async function platformConfigRoutes(fastify, option) {
    const redis = option.redis;
    
    // ===================== Platform Fee Routes =====================
    fastify.get("/platform/platform-fee", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: platformFeeSchema.getPlatformFeeSchema  
    }, async (request, reply) => {
        const cacheKey = `platform:platform-fee`

        // Try cache first
        const cachedPlatformFee = await redis.get(cacheKey);
        if (cachedPlatformFee) {
            console.log("=============== CACHED PLATFORM FEE ================");
            console.log(JSON.parse(cachedPlatformFee));
            return reply.code(200).send(JSON.parse(cachedPlatformFee));
        }

        // Otherwise fetch from db
        const platformFee = await platformFeeController.getPlatformFee(request, reply);
        // Cache for 1 hour
        const set = await redis.set(cacheKey, JSON.stringify(platformFee), "EX", 3600);
        console.log("=============== DB PLATFORM FEE ================");
        console.log(platformFee);
        return platformFee;
    });

    fastify.post("/platform/admin/platform-fee/update", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: platformFeeSchema.updatePlatformFeeSchema
    }, async (request, reply) => {
        await redis.del(`platform:platform-fee`)
        return platformFeeController.updatePlatformFee(request, reply);
    });

    // ===================== Delivery Fee Routes =====================
    fastify.get("/platform/delivery-fee", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: deliverFeeSchema.getDeliveryFeeSchema
    }, async (request, reply) => {
        const cacheKey = `platform:delivery-fee`;
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log("=============== CACHED DELIVERY FEE ================");
            console.log(cached)
            return reply.code(200).send(JSON.parse(cached));
        }

        const fee = await deliveryFeeController.getDeliveryFee(request, reply);
        await redis.set(cacheKey, JSON.stringify(fee), "EX", 3600);
        console.log("=============== DB DELIVERY FEE ================");
        console.log(fee);
        return fee;
    });

    fastify.post("/platform/admin/delivery-fee/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: deliverFeeSchema.updateDeliveryFeeSchema
    }, async (request, reply) => {
        await redis.del(`platform:delivery-fee`);
        return deliveryFeeController.updateDeliveryFee(request, reply);
    });

    // ===================== Tax Config Routes =====================
    fastify.get("/platform/tax-config", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: taxConfigSchema.taxConfigSchema
    }, async (request, reply) => {
        const cacheKey = `platform:tax-config`;
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log("=============== CACHED TAX FEE ================");
            console.log(cached)
            return reply.code(200).send(JSON.parse(cached));
        }

        const tax = await taxConfigController.getTaxConfig(request, reply);
        await redis.set(cacheKey, JSON.stringify(tax), "EX", 3600);
        console.log("=============== DB TAX FEE ================");
        console.log(tax)
        return tax;
    });

    fastify.post("/platform/admin/tax-config/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: taxConfigSchema.updateTaxConfigSchema 
    }, async (request, reply) => {
        await redis.del(`platform:tax-config`);
        return taxConfigController.updateTaxConfig(request, reply);
    });

    // ===================== Discount Routes =====================
    fastify.get("/platform/discount/:code", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: discountSchema.getDiscountByCodeSchema
    }, async (request, reply) => {
        const { code } = request.params;
        const cacheKey = `platform:discount:${code}`;
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log("=============== CACHED COUPON ================");
            console.log(cached)
            return reply.code(200).send(JSON.parse(cached));
        }

        const discount = await discountController.getDiscountByCode(request, reply);
        await redis.set(cacheKey, JSON.stringify(discount), "EX", 3600);
        console.log("=============== DB COUPON ================");
        console.log(discount)
        return discount;
    });

    fastify.post("/platform/admin/discount/upsert", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: discountSchema.upsertDiscountSchema
    }, async (request, reply) => {
        const code = request.body?.code?.trim();
        if (!code) {
            return reply.code(400).send({ error: "Discount code is required" });
        }
        request.body.code = code;
        await redis.del(`platform:discount:${code}`);
        return discountController.upsertDiscount(request, reply);
    });

    fastify.post("/platform/admin/discount/:code/deactivate", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: discountSchema.deactivateDiscountSchema
    }, async (request, reply) => {
        const { code } = request.params;
        await redis.del(`platform:discount:${code}`);
        return discountController.deactivateDiscount(request, reply);
    });

}
