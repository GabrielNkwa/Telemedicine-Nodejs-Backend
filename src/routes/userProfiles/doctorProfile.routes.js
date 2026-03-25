import {
  createDoctorProfile,
  getDoctorsProfile,
  getDoctorProfile,
  updateDoctorProfile,
  verifyDoctorProfile,
} from "../../controllers/userProfile/doctor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import {checkDoctorRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import * as doctorProfileSchema from "../../schemas/userProfiles/doctorProfile.schema.js"

async function invalidateDoctorProfileCaches(redis) {
  const stream = redis.scanStream({ match: "doctorProfile:all:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

async function doctorProfileRoutes(fastify, option) {
  const redis = option.redis;
  
  fastify.post("/profiles/doctor/create", { 
    preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole, dataAccessLogger], 
    schema: doctorProfileSchema.createDoctorProfileSchema
  }, 
    async (request, reply) => {
      const result = await createDoctorProfile(request, reply);
      try {
        await redis.del(`doctorProfile:${request.user._id}`)
        await redis.del(`doctorProfile:all`)
        await invalidateDoctorProfileCaches(redis)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate doctor profile caches");
      }
      return result;
    }
  );

  // LIST Doctor Profiles (cache enabled, paginated)
  fastify.get("/profiles/doctor/all", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: doctorProfileSchema.getDoctorsProfileSchema
  }, async (request, reply) => {
      const page = parseInt(request.query.page, 10) || 1;
      const limit = Math.min(parseInt(request.query.limit, 10) || 10, 100);
      const cacheKey = `doctorProfile:all:${page}_${limit}`;

      let cachedDoctorsProfile;
      try {
          cachedDoctorsProfile = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedDoctorsProfile) {
          request.log.debug({ cacheKey }, "Cache hit for doctors profiles list");
          return reply.code(200).send(JSON.parse(cachedDoctorsProfile));
      }

      const doctorsProfile = await getDoctorsProfile(request, reply);
      if (reply.sent || !doctorsProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(doctorsProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return doctorsProfile;
  });

  // GET Doctor Profile by User ID (cache enabled)
  fastify.get("/profiles/doctor/:user_id", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: doctorProfileSchema.getDoctorProfileSchema
  }, async (request, reply) => {
      const cacheKey = `doctorProfile:${request.params.user_id}`;

      let cachedDoctorProfile;
      try {
          cachedDoctorProfile = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedDoctorProfile) {
          request.log.debug({ cacheKey }, "Cache hit for doctor profile by ID");
          return reply.code(200).send(JSON.parse(cachedDoctorProfile));
      }

      const doctorProfile = await getDoctorProfile(request, reply);
      if (reply.sent || !doctorProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(doctorProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return doctorProfile;
  });

  fastify.put("/profiles/doctor/:user_id/update",{ 
    preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole, dataAccessLogger],
    schema: doctorProfileSchema.updateDoctorProfileSchema
  }, 
    async (request, reply) => {
      const result = await updateDoctorProfile(request, reply);
      try {
        await redis.del(`doctorProfile:${request.params.user_id}`)
        await redis.del(`doctorProfile:all`)
        await invalidateDoctorProfileCaches(redis)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate doctor profile caches");
      }
      return result;
    }
  );

  fastify.put("/profiles/doctor/:user_id/verify", { 
    preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
    schema: doctorProfileSchema.verifyDoctorProfileSchema 
  }, 
    async (request, reply) => {
      const result = await verifyDoctorProfile(request, reply);
      try {
        await redis.del(`doctorProfile:${request.params.user_id}`)
        await redis.del(`doctorProfile:all`)
        await invalidateDoctorProfileCaches(redis)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate doctor profile caches");
      }
      return result;
    }
  );
}

export default doctorProfileRoutes;
