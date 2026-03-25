import * as orgDeliveryFeeController from "../../controllers/organization/orgDeliveryFee.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import * as orgDeliveryFeeSchema from "../../schemas/organization/orgDelivery.schema.js";

export default async function orgDeliveryFeeRoutes(fastify, option) {
  const redis = option.redis;

    // ===================== Organization Delivery Fee Routes =====================

    // 🔹 Get current delivery fee for an organization
    fastify.get("/organizations/:organization_id/delivery-fee", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgDeliveryFeeSchema.getOrgDeliveryFeeSchema
    }, async (request, reply) => {
        const { organization_id } = request.params;
        const cacheKey = `organization:${organization_id}:delivery-fee`;

        let cachedFee;
        try {
            cachedFee = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedFee) {
            try {
                request.log.debug({ cacheKey }, "Cache hit for org delivery fee");
                return reply.code(200).send(JSON.parse(cachedFee));
            } catch (err) {
                request.log.warn({ err, cacheKey }, "Invalid cached JSON, evicting key");
                try {
                    await redis.del(cacheKey);
                } catch (delErr) {
                    request.log.warn({ err: delErr, cacheKey }, "Redis DEL failed during cache eviction");
                }
            }
        }

        const fee = await orgDeliveryFeeController.getOrgDeliveryFee(request, reply);
        if (reply.sent || !fee) return;

        try {
            await redis.set(cacheKey, JSON.stringify(fee), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return fee;
    });

    // 🔹 Create delivery fee for an organization
    fastify.post("/organizations/:organization_id/delivery-fee/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
        schema: orgDeliveryFeeSchema.createOrgDeliveryFeeSchema
    }, async (request, reply) => {
        const result = await orgDeliveryFeeController.createOrgDeliveryFee(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`organization:${request.params.organization_id}:delivery-fee`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for org delivery fee cache");
            }
        }
        return result;
    });

    // 🔹 Update delivery fee for an organization
    fastify.put("/organizations/:organization_id/delivery-fee/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
        schema: orgDeliveryFeeSchema.updateOrgDeliveryFeeSchema
    }, async (request, reply) => {
        const result = await orgDeliveryFeeController.updateOrgDeliveryFee(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`organization:${request.params.organization_id}:delivery-fee`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for org delivery fee cache");
            }
        }
        return result;
    });

    // 🔹 Deactivate delivery fee for an organization
    fastify.post("/organizations/:organization_id/delivery-fee/deactivate", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
        schema: orgDeliveryFeeSchema.deactivateOrgDeliveryFeeSchema
    }, async (request, reply) => {
        const result = await orgDeliveryFeeController.deactivateOrgDeliveryFee(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`organization:${request.params.organization_id}:delivery-fee`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for org delivery fee cache");
            }
        }
        return result;
    });
}
