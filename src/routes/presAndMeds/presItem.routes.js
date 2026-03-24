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
            await redis.del(`prescription:${request.params.prescription_id}:items`);
        }
        
        return result;
    });

    fastify.get("/prescriptions/:prescription_id/items", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.getPrescriptionItemsSchema
    }, async (request, reply) => {
        const cacheKey = `prescription:${request.params.prescription_id}:items`;

        const cachedItems = await redis.get(cacheKey);
        if (cachedItems) {
            console.log("============================ CACHED PRESCRIPTION ITEMS ==============================");
            console.log(JSON.parse(cachedItems));
            return reply.code(200).send(JSON.parse(cachedItems));
        }

        const items = await getPrescriptionItems(request, reply);
        if (reply.sent) return;
        if (items) {
            await redis.set(cacheKey, JSON.stringify(items), "EX", 3600);
            console.log("============================ DB PRESCRIPTION ITEMS ==============================");
            console.log(items);
        }
        return items;
    });

    fastify.get("/prescriptions/items/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.getPrescriptionItemByIdSchema
    }, async (request, reply) => {
        const cacheKey = `prescriptionItem:${request.params.id}`;

        const cachedItem = await redis.get(cacheKey);
        if (cachedItem) {
            console.log("============================ CACHED PRESCRIPTION ITEM ==============================");
            console.log(JSON.parse(cachedItem));
            return reply.code(200).send(JSON.parse(cachedItem));
        }

        const item = await getPrescriptionItemById(request, reply);
        if (!item) return;

        await redis.set(cacheKey, JSON.stringify(item), "EX", 3600);
        console.log("============================ DB PRESCRIPTION ITEM ==============================");
        console.log(item);
        return item;
    });

    fastify.put("/prescriptions/items/:id/update/:prescription_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.updatePrescriptionItemSchema
    }, async (request, reply) => {
        const result = await updatePrescriptionItem(request, reply);
        if (reply.statusCode === 200) {
            await redis.del(`prescriptionItem:${request.params.id}`);
            await redis.del(`prescription:${request.params.prescription_id}:items`);
        }
        return result;
    });

    fastify.delete("/prescriptions/items/:id/delete/:prescription_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.deletePrescriptionItemSchema
    }, async (request, reply) => {
        const result = await deletePrescriptionItem(request, reply);
        if (reply.statusCode === 204) {
            await redis.del(`prescriptionItem:${request.params.id}`);
            await redis.del(`prescription:${request.params.prescription_id}:items`);
        }
        return result;
    });

    // Pharmacist dispensing route
    fastify.put("/prescriptions/items/:id/dispense/:prescription_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: presItemSchema.dispensePrescriptionItemSchema
    }, async (request, reply) => {
        const result = await dispensePrescriptionItem(request, reply);
        if (reply.statusCode === 200) {
            await redis.del(`prescriptionItem:${request.params.id}`);
            await redis.del(`prescription:${request.params.prescription_id}:items`);
        }
        return result;
    });
}
