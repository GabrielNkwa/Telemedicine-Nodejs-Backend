import {
  createInventory,
  getInventories,
  getInventoryById,
  updateInventory,
  deleteInventory
} from "../../controllers/presAndMeds/medicationInv.controller.js";
import * as medicationsInvSchema from "../../schemas/presAndMeds/medicationsInv.schema.js" 
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkOrganization } from "../../middleware/checkOrg.middleware.js";
import {getOrgCheck} from "../../middleware/getOrganization.middleware.js"

export default async function medicationInventoryRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/medications/:organization_id/inventory/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: medicationsInvSchema.createInventorySchema
    }, async (request, reply) => {
        const result = await createInventory(request, reply);
        try {
            await redis.del(`org:${request.params.organization_id}:inventory`);
        } catch (err) {            
            request.log.warn({ err, orgId: request.params.organization_id }, "Redis DEL failed for organization inventory cache");
        }
        return result;
    });

    // LIST Inventories by Organization (cache enabled)
    fastify.get("/medications/:organization_id/inventory", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: medicationsInvSchema.getInventoriesSchema
    }, async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:inventory`;

        let cachedInv;
        try {
            cachedInv = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedInv) {
            request.log.debug({ cacheKey }, "Cache hit for organization inventory");
            return reply.code(200).send(JSON.parse(cachedInv));
        }

        const inventories = await getInventories(request, reply);
        if (reply.sent || !inventories) return;

        try {
            await redis.set(cacheKey, JSON.stringify(inventories), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return inventories;
    });

    // GET Inventory Item by ID (cache enabled)
    fastify.get("/medications/:organization_id/inventory/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: medicationsInvSchema.getInventoryByIdSchema
    }, async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:inventory:${request.params.id}`;

        let cachedInv;
        try {
            cachedInv = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedInv) {
            request.log.debug({ cacheKey }, "Cache hit for inventory item");
            return reply.code(200).send(JSON.parse(cachedInv));
        }

        const inventory = await getInventoryById(request, reply);
        if (reply.sent || !inventory) return;

        try {
            await redis.set(cacheKey, JSON.stringify(inventory), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return inventory;
    });

    fastify.put("/medications/:organization_id/inventory/:id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
        schema: medicationsInvSchema.updateInventorySchema
    }, async (request, reply) => {
        const result = await updateInventory(request, reply);
        if (reply.statusCode === 200) {
            try {
                await redis.del(`org:${request.params.organization_id}:inventory:${request.params.id}`);
                await redis.del(`org:${request.params.organization_id}:inventory`);
            } catch (err) {
                request.log.warn({ err, orgId: request.params.organization_id, inventoryId: request.params.id }, "Redis DEL failed for inventory cache");
            }
        }
        return result;
    });

    fastify.delete("/medications/:organization_id/inventory/:id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
        schema: medicationsInvSchema.deleteInventorySchema
    }, async (request, reply) => {
        const result = await deleteInventory(request, reply);
        if (reply.statusCode === 204) {
            try {
                await redis.del(`org:${request.params.organization_id}:inventory:${request.params.id}`);
                await redis.del(`org:${request.params.organization_id}:inventory`);
            } catch (err) {
                request.log.warn({ err, orgId: request.params.organization_id, inventoryId: request.params.id }, "Redis DEL failed for inventory cache");
            }
        }
        return result;
    });
}
