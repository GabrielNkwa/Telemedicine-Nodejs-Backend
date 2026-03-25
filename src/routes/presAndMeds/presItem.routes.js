import {
  createPrescriptionItem,
  getPrescriptionItems,
  getPrescriptionItemById,
  updatePrescriptionItem,
  deletePrescriptionItem,
  dispensePrescriptionItem
} from "../../controllers/presAndMeds/presItem.controller.js";
import * as presItemSchema from "../../schemas/presAndMeds/presItem.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";

export default async function prescriptionItemRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/prescriptions/:prescription_id/items/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.createPrescriptionItemSchema
    }, async (request, reply) => {
        const result = await createPrescriptionItem(request, reply);
        if (reply.statusCode === 201) {
            try {
                await redis.del(`prescription:${request.params.prescription_id}:items`);
            } catch (err) {
                request.log.warn({ err, prescriptionId: request.params.prescription_id }, "Redis DEL failed for prescription items cache after creation");
            }
        }
        
        return result;
    });

    // LIST Prescription Items (cache enabled)
    fastify.get("/prescriptions/:prescription_id/items", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.getPrescriptionItemsSchema
    }, async (request, reply) => {
        const cacheKey = `prescription:${request.params.prescription_id}:items`;

        let cachedItems;
        try {
            cachedItems = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedItems) {
            request.log.debug({ cacheKey }, "Cache hit for prescription items");
            return reply.code(200).send(JSON.parse(cachedItems));
        }

        const items = await getPrescriptionItems(request, reply);
        if (reply.sent || !items) return;

        try {
            await redis.set(cacheKey, JSON.stringify(items), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return items;
    });

    // GET Prescription Item by ID (cache enabled)
    fastify.get("/prescriptions/items/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.getPrescriptionItemByIdSchema
    }, async (request, reply) => {
        const cacheKey = `prescriptionItem:${request.params.id}`;

        let cachedItem;
        try {
            cachedItem = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedItem) {
            request.log.debug({ cacheKey }, "Cache hit for prescription item");
            return reply.code(200).send(JSON.parse(cachedItem));
        }

        const item = await getPrescriptionItemById(request, reply);
        if (reply.sent || !item) return;

        try {
            await redis.set(cacheKey, JSON.stringify(item), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return item;
    });

    fastify.put("/prescriptions/:prescription_id/items/:id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.updatePrescriptionItemSchema
    }, async (request, reply) => {
        const result = await updatePrescriptionItem(request, reply);
        if (reply.statusCode === 200) {
            try {
                await redis.del(`prescriptionItem:${request.params.id}`);
                await redis.del(`prescription:${request.params.prescription_id}:items`);
            } catch (err) {
                request.log.warn({ err, prescriptionItemId: request.params.id }, "Redis DEL failed for updated prescription item cache");
            }
        }
        return result;
    });

    fastify.delete("/prescriptions/:prescription_id/items/:id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.deletePrescriptionItemSchema
    }, async (request, reply) => {
        const result = await deletePrescriptionItem(request, reply);
        if (reply.statusCode === 204) {
            try {
                await redis.del(`prescriptionItem:${request.params.id}`);
                await redis.del(`prescription:${request.params.prescription_id}:items`);
            } catch (err) {
                request.log.warn({ err, prescriptionItemId: request.params.id }, "Redis DEL failed for deleted prescription item cache");
            }
        }
        return result;
    });

    // Pharmacist dispensing route
    fastify.put("/prescriptions/:prescription_id/items/:id/dispense", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.dispensePrescriptionItemSchema
    }, async (request, reply) => {
        const result = await dispensePrescriptionItem(request, reply);
        if (reply.statusCode === 200) {
            try {
                await redis.del(`prescriptionItem:${request.params.id}`);
                await redis.del(`prescription:${request.params.prescription_id}:items`);
            } catch (err) {
                request.log.warn({ err, prescriptionItemId: request.params.id }, "Redis DEL failed for dispensed prescription item cache");
            }
        }
        return result;
    });
}
