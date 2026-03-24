import {
    createPrescription,
    getPrescriptions,
    getPrescriptionById,
    updatePrescription,
    deletePrescription,
    verifyPrescription
} from "../../controllers/presAndMeds/prescriptions.controller.js";
import * as prescriptionsSchema from "../../schemas/presAndMeds/prescriptions.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";

export default async function prescriptionRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/patients/:patient_id/prescriptions/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.createPrescriptionSchema 
    }, async (request, reply) => {
        await redis.del(`patient:${request.params.patient_id}:prescriptions`);
        return createPrescription(request, reply);
    });

    fastify.get("/patients/:patient_id/prescriptions", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.getPrescriptionsSchema 
    }, async (request, reply) => {
        const cacheKey = `patient:${request.params.patient_id}:prescriptions`;

        const cachedPrescriptions = await redis.get(cacheKey);
        if (cachedPrescriptions) {
            console.log("============================ CACHED PRESCRIPTIONS ==============================");
            console.log(JSON.parse(cachedPrescriptions));
            return reply.code(200).send(JSON.parse(cachedPrescriptions));
        }

        const prescriptions = await getPrescriptions(request, reply);
        if (reply.sent) return;
        if (prescriptions) {
            await redis.set(cacheKey, JSON.stringify(prescriptions), "EX", 3600);
            console.log("============================ DB PRESCRIPTIONS ==============================");
            console.log(prescriptions);
        }
        return prescriptions;
    });

    fastify.get("/prescriptions/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.getPrescriptionByIdSchema 
    }, async (request, reply) => {
        const cacheKey = `prescription:${request.params.id}`;

        const cachedPrescription = await redis.get(cacheKey);
        if (cachedPrescription) {
            console.log("============================ CACHED PRESCRIPTION ==============================");
            console.log(JSON.parse(cachedPrescription));
            return reply.code(200).send(JSON.parse(cachedPrescription));
        }

        const prescription = await getPrescriptionById(request, reply);
        if (!prescription) return;

        await redis.set(cacheKey, JSON.stringify(prescription), "EX", 3600);
        console.log("============================ DB PRESCRIPTION ==============================");
        console.log(prescription);
        return prescription;
    });

    fastify.put("/prescriptions/:patient_id/update/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.updatePrescriptionSchema 
    }, async (request, reply) => {
        const result = await updatePrescription(request, reply);
        if (reply.statusCode === 200) {
            await redis.del(`prescription:${request.params.id}`);
            await redis.del(`patient:${request.params.patient_id}:prescriptions`);
        }
        return result;
    });

    fastify.delete("/prescriptions/:patient_id/delete/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.deletePrescriptionSchema 
    }, async (request, reply) => {
        const result = await deletePrescription(request, reply);
        if (reply.statusCode === 204) {
            await redis.del(`prescription:${request.params.id}`);
            await redis.del(`patient:${request.params.patient_id}:prescriptions`);
        }
        return result;
    });

    // Pharmacist verification route
    fastify.put("/prescriptions/:id/verify/:patient_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.verifyPrescriptionSchema 
    }, async (request, reply) => {
        const result = await verifyPrescription(request, reply);

        if (reply.statusCode === 200) {
            await redis.del(`prescription:${request.params.id}`);
            await redis.del(`patient:${request.params.patient_id}:prescriptions`);
        }

        return result;
    });
}
