import {
  createSocialWorkerProfile,
  getSocialWorkersProfile,
  getSocialWorkerProfile,
  updateSocialWorkerProfile,
  verifySocialWorkerProfile
} from "../../controllers/userProfile/socialWorker.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import {checkSocialWorkerRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import * as socialWorkerProfileSchema from "../../schemas/userProfiles/socialWorkerProfile.schema.js"

async function invalidatesocialWorkerProfileCaches(redis) {
  const stream = redis.scanStream({ match: "socialWorkerProfile:all:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

async function socialWorkerProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/profiles/social-worker/create", { 
    preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole, dataAccessLogger ],
    schema: socialWorkerProfileSchema.createSocialWorkerProfileSchema
  }, 
    async (request, reply) => {
      const result = await createSocialWorkerProfile(request, reply);
      try {
        await redis.del(`socialWorkerProfile:${request.user._id}`)
        await redis.del(`socialWorkerProfile:all`)
        await invalidatesocialWorkerProfileCaches(redis)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate social worker profile caches after creation");
      }
      return result;
    }
  );

  // LIST Social Worker Profiles (cache enabled, paginated)
  fastify.get("/profiles/social-worker/all", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: socialWorkerProfileSchema.getSocialWorkersProfileSchema
  }, async (request, reply) => {
      const page = request.query.page || 1;
      const limit = request.query.limit || 10;
      const cacheKey = `socialWorkerProfile:all:${page}_${limit}`;

      let cachedSocialWorkers;
      try {
          cachedSocialWorkers = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedSocialWorkers) {
          request.log.debug({ cacheKey }, "Cache hit for social worker profiles list");
          return reply.code(200).send(JSON.parse(cachedSocialWorkers));
      }

      const socialWorkersProfile = await getSocialWorkersProfile(request, reply);
      if (reply.sent || !socialWorkersProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(socialWorkersProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return socialWorkersProfile;
  });

  // GET Social Worker Profile by User ID (cache enabled)
  fastify.get("/profiles/social-worker/:user_id", {
      preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
      schema: socialWorkerProfileSchema.getSocialWorkerProfileSchema
  }, async (request, reply) => {
      const cacheKey = `socialWorkerProfile:${request.params.user_id}`;

      let cachedSocialWorker;
      try {
          cachedSocialWorker = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedSocialWorker) {
          request.log.debug({ cacheKey }, "Cache hit for social worker profile by ID");
          return reply.code(200).send(JSON.parse(cachedSocialWorker));
      }

      const socialWorkerProfile = await getSocialWorkerProfile(request, reply);
      if (reply.sent || !socialWorkerProfile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(socialWorkerProfile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return socialWorkerProfile;
  });

  fastify.put("/profiles/social-worker/:user_id/update", { 
    preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole, dataAccessLogger ],
    schema: socialWorkerProfileSchema.updateSocialWorkerProfileSchema
  }, 
    async (request, reply) => {
      const result = await updateSocialWorkerProfile(request, reply);
      try {
        await redis.del(`socialWorkerProfile:${request.params.user_id}`)
        await redis.del(`socialWorkerProfile:all`)
        await invalidatesocialWorkerProfileCaches(redis)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate social worker profile caches after update");
      }
      return result;
    }
  );

  fastify.put("/profiles/social-worker/:user_id/verify", { 
    preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
    schema: socialWorkerProfileSchema.verifySocialWorkerProfileSchema
  }, 
    async (request, reply) => {
      const result = await verifySocialWorkerProfile(request, reply);
      try {
        await redis.del(`socialWorkerProfile:${request.params.user_id}`)
        await redis.del(`socialWorkerProfile:all`)
        await invalidatesocialWorkerProfileCaches(redis)
      } catch (err) {
        request.log.warn({ err }, "Failed to invalidate social worker profile caches after verification");
      }
        
      return result;
    }
  );
}

export default socialWorkerProfileRoutes;
