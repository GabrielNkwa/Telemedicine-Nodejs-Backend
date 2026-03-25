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
import {checkOrganization} from "../../middleware/checkOrg.middleware.js"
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
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
    preValidation: [parseImageUpload],
    schema: medicationsSchema.createMedicationSchema
  }, async (request, reply) => {
    // await parseImageUpload(request)
    const result = await createMedication(request, reply);
    if (reply.statusCode === 201) {
      try {
        await redis.del("medications:all");
        await invalidateMedicationCaches(redis);
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate medication caches after creation");
      }
    }
    return result;
  });

  // LIST Medications (cache enabled, skip cache for search queries)
  fastify.get("/medications/all", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: medicationsSchema.getMedicationsSchema
  }, async (request, reply) => {
      const queryKeys = Object.keys(request.query || {});
      const isSearch = queryKeys.includes("search");

      // Skip cache if it's a search query
      if (isSearch) {
          const medications = await getMedications(request, reply);
          request.log.debug("Cache skipped due to search query, fetched from DB");
          return medications;
      }

      const filterKey = queryKeys.length > 0 ? queryKeys.join("_") : "all";
      const cacheKey = `medications:${filterKey}`;

      let cachedMeds;
      try {
          cachedMeds = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedMeds) {
          request.log.debug({ cacheKey }, "Cache hit for medications");
          return reply.code(200).send(JSON.parse(cachedMeds));
      }

      const medications = await getMedications(request, reply);
      if (reply.sent || !medications) return;

      try {
          await redis.set(cacheKey, JSON.stringify(medications), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return medications;
  });

  // GET Medication by ID (cache enabled)
  fastify.get("/medications/:id", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: medicationsSchema.getMedicationByIdSchema
  }, async (request, reply) => {
      const cacheKey = `medication:${request.params.id}`;

      let cachedMed;
      try {
          cachedMed = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedMed) {
          request.log.debug({ cacheKey }, "Cache hit for medication by ID");
          return reply.code(200).send(JSON.parse(cachedMed));
      }

      const medication = await getMedicationById(request, reply);
      if (reply.sent || !medication) return;

      try {
          await redis.set(cacheKey, JSON.stringify(medication), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return medication;
  });

  fastify.put("/medications/:organization_id/:id/update", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
    preValidation: [parseImageUpload],
    schema: medicationsSchema.updateMedicationSchema
  }, async (request, reply) => {
    // await parseImageUpload(request);
    const result = await updateMedication(request, reply);
    if (reply.statusCode === 200) {
      try {
        await redis.del(`medication:${request.params.id}`);
        await invalidateMedicationCaches(redis);
      } catch (err) {
        request.log.warn({ err, medicationId: request.params.id }, "Failed to invalidate medication caches after update");
      }
    }
    return result;
  });

  fastify.delete("/medications/:organization_id/:id/delete", {
    preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
    schema: medicationsSchema.deleteMedicationSchema
  }, async (request, reply) => {
    const result = await deleteMedication(request, reply);
    if (reply.statusCode === 204) {
      try {
        await redis.del(`medication:${request.params.id}`);
        await invalidateMedicationCaches(redis);
      } catch (err) {
        request.log.warn({ err, medicationId: request.params.id }, "Failed to invalidate medication caches after deletion");
      }
    }
    return result;
  });
}
