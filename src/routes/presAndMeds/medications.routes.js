import {
  createMedication,
  getMedications,
  getMedicationById,
  updateMedication,
  deleteMedication
} from "../../controllers/presAndMeds/medications.controller.js";
import * as medicationsSchema from "../../schemas/presAndMeds/medications.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import checkIfUserHasOrganization from "../../middleware/checkOrg.middleware.js"
import parseImageUpload from "../../middleware/imageUpload.middleware.js";

async function invalidateMedicationCaches(redis) {
  const stream = redis.scanStream({ match: "medications:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

export default async function medicationRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/medications/create", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkIfUserHasOrganization, dataAccessLogger],
    schema: medicationsSchema.createMedicationSchema
  }, async (request, reply) => {
    await parseImageUpload(request)
    const result = await createMedication(request, reply);
    if (reply.statusCode === 201) {
      await redis.del("medications:all");
      await invalidateMedicationCaches(redis);
    }
    return result;
  });

  fastify.get("/medications/all", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
    schema: medicationsSchema.getMedicationsSchema
  }, async (request, reply) => {
    const queryKeys = Object.keys(request.query || {});
    const isSearch = queryKeys.includes("search");

    // If it's a search query, skip cache entirely
    if (isSearch) {
      const medications = await getMedications(request, reply);
      console.log("=========== DB MEDICATIONS (SEARCH) ===========");
      console.log(medications);
      return medications;
    }

    const filterKey = queryKeys.length > 0 ? queryKeys.join("_") : "all";
    const cacheKey = `medications:${filterKey}`;

    // Try cache first
    const cachedMeds = await redis.get(cacheKey);
    if (cachedMeds) {
      console.log("=========== CACHED MEDICATIONS ===========");
      console.log(JSON.parse(cachedMeds));
      return reply.code(200).send(JSON.parse(cachedMeds));
    }

    // Otherwise fetch from DB
    const medications = await getMedications(request, reply);
    console.log("=========== DB MEDICATIONS ===========");
    console.log(medications);

    // Cache for 1 hour
    await redis.set(cacheKey, JSON.stringify(medications), "EX", 3600);
    return medications;
  });

  fastify.get("/medications/:id", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
    schema: medicationsSchema.getMedicationByIdSchema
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
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkIfUserHasOrganization, dataAccessLogger],
    schema: medicationsSchema.updateMedicationSchema
  }, async (request, reply) => {
    await parseImageUpload(request);
    const result = await updateMedication(request, reply);
    if (reply.statusCode === 200) {
      await redis.del(`medication:${request.params.id}`);
      await invalidateMedicationCaches(redis);
    }
    return result;
  });

  fastify.delete("/medications/:id/delete", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkIfUserHasOrganization, dataAccessLogger],
    schema: medicationsSchema.deleteMedicationSchema
  }, async (request, reply) => {
    const result = await deleteMedication(request, reply);
    if (reply.statusCode === 204) {
      await redis.del(`medication:${request.params.id}`);
      await invalidateMedicationCaches(redis);
    }
    return result;
  });
}
