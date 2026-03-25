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
        const cacheKey = `platform:platform-fee`;

        let cachedPlatformFee;
        try {
            cachedPlatformFee = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedPlatformFee) {
            request.log.debug({ cacheKey }, "Cache hit for platform fee");
            return reply.code(200).send(JSON.parse(cachedPlatformFee));
        }

        const platformFee = await platformFeeController.getPlatformFee(request, reply);
        if (reply.sent || !platformFee) return;

        try {
            await redis.set(cacheKey, JSON.stringify(platformFee), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return platformFee;
    });

    fastify.post("/platform/admin/platform-fee/update", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: platformFeeSchema.updatePlatformFeeSchema
    }, async (request, reply) => {
        const result = await platformFeeController.updatePlatformFee(request, reply);
        try {
            await redis.del(`platform:platform-fee`)
        } catch (err) {
            request.log.warn({ err }, "Redis DEL for platform:platform-fee failed");
        }
        return result;
    });

    // ===================== Delivery Fee Routes =====================
    fastify.get("/platform/delivery-fee", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: deliverFeeSchema.getDeliveryFeeSchema
    }, async (request, reply) => {
        const cacheKey = `platform:delivery-fee`;

        let cachedDeliveryFee;
        try {
            cachedDeliveryFee = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedDeliveryFee) {
            request.log.debug({ cacheKey }, "Cache hit for delivery fee");
            return reply.code(200).send(JSON.parse(cachedDeliveryFee));
        }

        const fee = await deliveryFeeController.getDeliveryFee(request, reply);
        if (reply.sent || !fee) return;

        try {
            await redis.set(cacheKey, JSON.stringify(fee), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return fee;
    });

    fastify.post("/platform/admin/delivery-fee/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: deliverFeeSchema.updateDeliveryFeeSchema
    }, async (request, reply) => {
        const result = await deliveryFeeController.updateDeliveryFee(request, reply);
        try {
            await redis.del(`platform:delivery-fee`);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL for platform:delivery-fee failed");
        }
        return result;
    });

    // ===================== Tax Config Routes =====================
    fastify.get("/platform/tax-config", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: taxConfigSchema.getTaxConfigSchema
    }, async (request, reply) => {
        const cacheKey = `platform:tax-config`;

        let cachedTaxConfig;
        try {
            cachedTaxConfig = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedTaxConfig) {
            request.log.debug({ cacheKey }, "Cache hit for tax config");
            return reply.code(200).send(JSON.parse(cachedTaxConfig));
        }

        const tax = await taxConfigController.getTaxConfig(request, reply);
        if (reply.sent || !tax) return;

        try {
            await redis.set(cacheKey, JSON.stringify(tax), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return tax;
    });

    fastify.post("/platform/admin/tax-config/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: taxConfigSchema.updateTaxConfigSchema 
    }, async (request, reply) => {
        const result = await taxConfigController.updateTaxConfig(request, reply);
        try {
            await redis.del(`platform:tax-config`);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL for platform:tax-config failed");
        }
        return result;
    });

    // ===================== Discount Routes =====================
    fastify.get("/platform/discount/:code", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: discountSchema.getDiscountByCodeSchema
    }, async (request, reply) => {
        const { code } = request.params;
        const cacheKey = `platform:discount:${code}`;

        let cachedDiscount;
        try {
            cachedDiscount = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedDiscount) {
            request.log.debug({ cacheKey }, "Cache hit for discount code");
            return reply.code(200).send(JSON.parse(cachedDiscount));
        }

        const discount = await discountController.getDiscountByCode(request, reply);
        if (reply.sent || !discount) return;

        try {
            await redis.set(cacheKey, JSON.stringify(discount), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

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

        const result = await discountController.upsertDiscount(request, reply);
        try {
            await redis.del(`platform:discount:${code}`);
        } catch (err) {
            request.log.warn({ err, code }, `Redis DEL failed for platform:discount:${code}`);
        }
        return result;
    });

    fastify.post("/platform/admin/discount/:code/deactivate", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger],
        schema: discountSchema.deactivateDiscountSchema
    }, async (request, reply) => {
        const { code } = request.params;
        const result = await discountController.deactivateDiscount(request, reply);
        try {
            await redis.del(`platform:discount:${code}`);
        } catch (err) {
            request.log.warn({ err, code }, `Redis DEL failed for platform:discount:${code}`);
        }
        return result;
    });

}
