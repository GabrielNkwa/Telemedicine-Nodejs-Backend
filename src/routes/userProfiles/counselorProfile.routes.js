import {
  createCounselorProfile,
  getCounselorsProfile,
  getCounselorProfile,
  updateCounselorProfile,
  verifyCounselorProfile,
} from "../../controllers/userProfile/counselor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import {checkCounselorRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import * as counselorProfileSchema from "../../schemas/userProfiles/counselorProfile.schema.js"

async function invalidateCounselorProfileCaches(redis) {
  const stream = redis.scanStream({ match: "counselorProfile:all:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

async function counselorProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/profiles/counselor/create", {
    preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole, dataAccessLogger ],
    schema: counselorProfileSchema.createCounselorProfileSchema
  }, 
    async (request, reply) => {
      const result = await createCounselorProfile(request, reply);
      
      try {
        await redis.del(`counselorProfile:${request.user._id}`);
        await redis.del(`counselorProfile:all`);
        await invalidateCounselorProfileCaches(redis);
      } catch (err) {
        request.log.warn({ err }, "Redis DEL failed during counselor profile creation");
      }
        
      return result;
    }
  );

  // LIST Counselor Profiles (cache enabled, paginated)
  fastify.get("/profiles/counselor/all", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: counselorProfileSchema.getCounselorsProfileSchema
  }, async (request, reply) => {
      const page = request.query.page || 1;
      const limit = request.query.limit || 10;
      const cacheKey = `counselorProfile:all:${page}_${limit}`;

      let cachedCounselorsProfile;
      try {
          cachedCounselorsProfile = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedCounselorsProfile) {
          request.log.debug({ cacheKey }, "Cache hit for counselor profiles list");
          return reply.code(200).send(JSON.parse(cachedCounselorsProfile));
      }

      const counselorsProfile = await getCounselorsProfile(request, reply);
      if (reply.sent || !counselorsProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(counselorsProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return counselorsProfile;
  });

  // GET Counselor Profile by User ID (cache enabled)
  fastify.get("/profiles/counselor/:user_id", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: counselorProfileSchema.getCounselorProfileSchema
  }, async (request, reply) => {
      const cacheKey = `counselorProfile:${request.params.user_id}`;

      let cachedCounselorProfile;
      try {
          cachedCounselorProfile = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedCounselorProfile) {
          request.log.debug({ cacheKey }, "Cache hit for counselor profile by ID");
          return reply.code(200).send(JSON.parse(cachedCounselorProfile));
      }

      const counselorProfile = await getCounselorProfile(request, reply);
      if (reply.sent || !counselorProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(counselorProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return counselorProfile;
  });

  // UPDATE Counselor Profile by User ID (cache enabled)
  fastify.put("/profiles/counselor/:user_id/update", {
    preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole, dataAccessLogger ],
    schema: counselorProfileSchema.updateCounselorProfileSchema
  }, async (request, reply) => {
      const result = await updateCounselorProfile(request, reply);
     
      try {
        await redis.del(`counselorProfile:${request.params.user_id}`);
        await redis.del(`counselorProfile:all`);
        await invalidateCounselorProfileCaches(redis);
      } catch (err) {
        request.log.warn({ err, userId: request.params.user_id }, "Redis DEL failed during counselor profile update");
      }
        
      return result;
    }
  );

  fastify.put("/profiles/counselor/:user_id/verify", {
    preHandler: [ fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger ],
    schema: counselorProfileSchema.verifyCounselorProfileSchema
  }, 
    async (request, reply) => {
      const result = await verifyCounselorProfile(request, reply);
      
      try {
        await redis.del(`counselorProfile:${request.params.user_id}`);
        await redis.del(`counselorProfile:all`);
        await invalidateCounselorProfileCaches(redis);
      } catch (err) {
        request.log.warn({ err, userId: request.params.user_id }, "Redis DEL failed during counselor profile verification");
      }
        
      return result;
    }
  );

}

export default counselorProfileRoutes;
