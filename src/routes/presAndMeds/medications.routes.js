import {
  createMedication,
  getMedications,
  getMedicationById,
  updateMedication,
  deleteMedication
} from "../../controllers/presAndMeds/medications.controller.js";

import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import checkIfUserHasOrganization from "../../middleware/checkOrg.middleware.js"

export default async function medicationRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/medications/create", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkIfUserHasOrganization, dataAccessLogger]
  }, async (request, reply) => {
    const result = await createMedication(request, reply);
    if (reply.statusCode === 201) {
      await redis.del("medications:all");
    }
    return result;
  });

  fastify.get("/medications/all", {
    preHandler: [fastify.authenticate, dataAccessLogger]
  }, async (request, reply) => {
    const cacheKey = "medications:all";

    const cachedMeds = await redis.get(cacheKey);
    if (cachedMeds) {
      console.log("============================ CACHED MEDICATIONS ==============================");
      console.log(JSON.parse(cachedMeds));
      return reply.code(200).send(JSON.parse(cachedMeds));
    }

    const medications = await getMedications(request, reply);
    if (medications) {
      await redis.set(cacheKey, JSON.stringify(medications), "EX", 3600);
      console.log("============================ DB MEDICATIONS ==============================");
      console.log(medications);
    }
    return medications;
  });

  fastify.get("/medications/:id", {
    preHandler: [fastify.authenticate, dataAccessLogger]
  }, async (request, reply) => {
    const cacheKey = `medication:${request.params.id}`;

    const cachedMed = await redis.get(cacheKey);
    if (cachedMed) {
      console.log("============================ CACHED MEDICATION ==============================");
      console.log(JSON.parse(cachedMed));
      return reply.code(200).send(JSON.parse(cachedMed));
    }

    const medication = await getMedicationById(request, reply);
    if (!medication) return;

    await redis.set(cacheKey, JSON.stringify(medication), "EX", 3600);
    console.log("============================ DB MEDICATION ==============================");
    console.log(medication);
    return medication;
  });

  fastify.put("/medications/:id/update", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkIfUserHasOrganization, dataAccessLogger]
  }, async (request, reply) => {
    await redis.del(`medication:${request.params.id}`);
    await redis.del("medications:all");
    return updateMedication(request, reply);
  });

  fastify.delete("/medications/:id/delete", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkIfUserHasOrganization, dataAccessLogger]
  }, async (request, reply) => {
    await redis.del(`medication:${request.params.id}`);
    await redis.del("medications:all");
    return deleteMedication(request, reply);
  });
}
