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
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, getOrgCheck, dataAccessLogger],
        schema: medicationsInvSchema.createInventorySchema
    }, async (request, reply) => {
        await redis.del(`org:${request.params.organization_id}:inventory`);
        return createInventory(request, reply);
    });

    fastify.get("/medications/:organization_id/inventory", {
        preHandler: [fastify.authenticate, dataAccessLogger],
        schema: medicationsInvSchema.getInventoriesSchema
    }, async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:inventory`;

        const cachedInv = await redis.get(cacheKey);
        if (cachedInv) {
            console.log("============================ CACHED INVENTORY ==============================");
            console.log(JSON.parse(cachedInv));
            return reply.code(200).send(JSON.parse(cachedInv));
        }

        const inventories = await getInventories(request, reply);
        if (reply.sent) return;
        if (inventories && inventories.length > 0) {
            await redis.set(cacheKey, JSON.stringify(inventories), "EX", 3600);
            console.log("============================ DB INVENTORY ==============================");
            console.log(inventories);
        }
        
        return inventories;
    });

    fastify.get("/medications/:organization_id/inventory/:id", {
        preHandler: [fastify.authenticate, dataAccessLogger],
        schema: medicationsInvSchema.getInventoryByIdSchema
    }, async (request, reply) => {
        const cacheKey = `inventory:${request.params.id}`;

        const cachedInv = await redis.get(cacheKey);
        if (cachedInv) {
            console.log("============================ CACHED INVENTORY ITEM ==============================");
            console.log(JSON.parse(cachedInv));
            return reply.code(200).send(JSON.parse(cachedInv));
        }

        const inventory = await getInventoryById(request, reply);
        if (!inventory) return;
        
        await redis.set(cacheKey, JSON.stringify(inventory), "EX", 3600);
        console.log("============================ DB INVENTORY ITEM ==============================");
        console.log(inventory);
        return inventory;
    });

    fastify.put("/medications/:organization_id/inventory/:id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
        schema: medicationsInvSchema.updateInventorySchema
    }, async (request, reply) => {
        const result = await updateInventory(request, reply);
        if (reply.statusCode === 200) {
            await redis.del(`inventory:${request.params.id}`);
            await redis.del(`org:${request.params.organization_id}:inventory`);
        }
        return result;
    });

    fastify.delete("/medications/:organization_id/inventory/:id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
        schema: medicationsInvSchema.deleteInventorySchema
    }, async (request, reply) => {
        const result = await deleteInventory(request, reply);
        if (reply.statusCode === 204) {
            await redis.del(`inventory:${request.params.id}`);
            await redis.del(`org:${request.params.organization_id}:inventory`);
        }
        return result;
    });
}
