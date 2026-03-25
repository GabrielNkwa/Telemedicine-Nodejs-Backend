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
        const result = await createPrescription(request, reply);
        try {
            await redis.del(`patient:${request.params.patient_id}:prescriptions`);
        } catch (err) {
            request.log.warn({ err, patientId: request.params.patient_id }, "Redis DEL failed for patient prescriptions cache");
        }
        return result;
    });

    // LIST Prescriptions by Patient (cache enabled)
    fastify.get("/patients/:patient_id/prescriptions", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.getPrescriptionsSchema
    }, async (request, reply) => {
        const cacheKey = `patient:${request.params.patient_id}:prescriptions`;

        let cachedPrescriptions;
        try {
            cachedPrescriptions = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedPrescriptions) {
            request.log.debug({ cacheKey }, "Cache hit for patient prescriptions");
            return reply.code(200).send(JSON.parse(cachedPrescriptions));
        }

        const prescriptions = await getPrescriptions(request, reply);
        if (reply.sent || !prescriptions) return;

        try {
            await redis.set(cacheKey, JSON.stringify(prescriptions), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return prescriptions;
    });

    // GET Prescription by ID (cache enabled)
    fastify.get("/patients/:patient_id/prescriptions/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.getPrescriptionByIdSchema
    }, async (request, reply) => {
        const cacheKey = `patient:${request.params.patient_id}:prescription:${request.params.id}`;

        let cachedPrescription;
        try {
            cachedPrescription = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedPrescription) {
            request.log.debug({ cacheKey }, "Cache hit for prescription by ID");
            return reply.code(200).send(JSON.parse(cachedPrescription));
        }

        const prescription = await getPrescriptionById(request, reply);
        if (reply.sent || !prescription) return;

        try {
            await redis.set(cacheKey, JSON.stringify(prescription), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return prescription;
    });

    fastify.put("/patients/:patient_id/prescriptions/:id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.updatePrescriptionSchema 
    }, async (request, reply) => {
        const result = await updatePrescription(request, reply);
        if (reply.statusCode === 200) {
            try {
                await redis.del(`patient:${request.params.patient_id}:prescription:${request.params.id}`);
                await redis.del(`patient:${request.params.patient_id}:prescriptions`);
            } catch (err) {
                request.log.warn({ err, prescriptionId: request.params.id }, "Redis DEL failed for updated prescription cache");
            }
        }
        return result;
    });

    fastify.delete("/patients/:patient_id/prescriptions/:id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.deletePrescriptionSchema 
    }, async (request, reply) => {
        const result = await deletePrescription(request, reply);
        if (reply.statusCode === 204) {
            try {
                await redis.del(`patient:${request.params.patient_id}:prescription:${request.params.id}`);
                await redis.del(`patient:${request.params.patient_id}:prescriptions`);
            } catch (err) {
                request.log.warn({ err, prescriptionId: request.params.id }, "Redis DEL failed for deleted prescription cache");
            }
        }
        return result;
    });

    // Pharmacist verification route
    fastify.put("/patients/:patient_id/prescriptions/:id/verify", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: prescriptionsSchema.verifyPrescriptionSchema 
    }, async (request, reply) => {
        const result = await verifyPrescription(request, reply);

        if (reply.statusCode === 200) {
            try {
                await redis.del(`patient:${request.params.patient_id}:prescription:${request.params.id}`);
                await redis.del(`patient:${request.params.patient_id}:prescriptions`);
            } catch (err) {
                request.log.warn({ err, prescriptionId: request.params.id }, "Redis DEL failed for verified prescription cache");
            }
        }

        return result;
    });
}
