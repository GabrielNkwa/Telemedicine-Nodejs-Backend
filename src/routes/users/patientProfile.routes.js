import {
  createPatientProfile,
  getPatientProfile,
  updatePatientProfile,
} from "../../controllers/userProfile/patient.controller.js";
import {checkPatientRole} from "../../middleware/roleStatus.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

async function patientProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/patient-profile/create", {preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole, dataAccessLogger ]}, 
    async (request, reply) => {
      await redis.del(`patientProfile:${request.user._id}`)
      return createPatientProfile(request, reply);
    }
  );

  fastify.get("/patient-profile/:userId", {preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole, dataAccessLogger ]}, 
    async (request, reply) => {
      const cacheKey = `patientProfile:${request.params.userId}`

      // try cache first
      const cachedPatientProfile = await redis.get(cacheKey)
      if (cachedPatientProfile) {
        console.log("============================ CACHED patient PROFILE ==============================");
        console.log(JSON.parse(cachedPatientProfile));
        return reply.code(200).send(JSON.parse(cachedPatientProfile));
      }

      // otherwise fetch from DB
      const patientProfile = await getPatientProfile(request, reply);
      if (!patientProfile) return;
      //cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(patientProfile), "EX", 3600);
      console.log("============================ DB patient PROFILE ==============================");
      console.log(patientProfile);

      return patientProfile;
    }
  );
  fastify.put("/patient-profile/:user_id", {preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole, dataAccessLogger ]}, 
    async (request, reply) => {
      await redis.del(`patientProfile:${request.params.user_id}`)
      return updatePatientProfile(request, reply);
    }
  );
}

export default patientProfileRoutes;
