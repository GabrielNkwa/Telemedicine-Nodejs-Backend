import {
  createPatientProfile,
  getPatientProfile,
  updatePatientProfile,
} from "../../controllers/userProfile/patient.controller.js";
import {checkPatientRole} from "../../middleware/roleStatus.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import * as patientProfileSchema from "../../schemas/userProfiles/patientProfile.schema.js"

async function patientProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/profiles/patient/create", {
    preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole, dataAccessLogger ],
    schema: patientProfileSchema.createPatientProfileSchema
  }, 
    async (request, reply) => {
      const result = await createPatientProfile(request, reply);
      try {
        await redis.del(`patientProfile:${request.user._id}`)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate patient profile caches after creation");
      }
      return result;
    }
  );

  // GET Patient Profile by User ID (cache enabled)
  fastify.get("/profiles/patient/:user_id", {
      preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole, dataAccessLogger],
      schema: patientProfileSchema.getPatientProfileSchema
  }, async (request, reply) => {
      const cacheKey = `patientProfile:${request.params.user_id}`;

      let cachedPatientProfile;
      try {
          cachedPatientProfile = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedPatientProfile) {
          request.log.debug({ cacheKey }, "Cache hit for patient profile");
          return reply.code(200).send(JSON.parse(cachedPatientProfile));
      }

      const patientProfile = await getPatientProfile(request, reply);
      if (reply.sent || !patientProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(patientProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return patientProfile;
  });

  fastify.put("/profiles/patient/:user_id", {
    preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole, dataAccessLogger ],
    schema: patientProfileSchema.updatePatientProfileSchema
  }, 
    async (request, reply) => {
      const result = await updatePatientProfile(request, reply);
      try {
        await redis.del(`patientProfile:${request.params.user_id}`)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate patient profile caches after update");
      }
      return result;
    }
  );
}

export default patientProfileRoutes;
