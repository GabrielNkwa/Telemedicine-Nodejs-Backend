import parseImageUpload from "../../middleware/imageUpload.middleware.js"

import * as userProfileController from "../../controllers/user/userProfile.controller.js";

import checkUserProfile from "../../middleware/userProfile.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

import * as userProfileSchema from "../../schemas/users/userProfile.schema.js"

async function invalidateUserProfilesCaches(redis) {
  const stream = redis.scanStream({ match: "userProfiles:list:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

export default async function userProfileRoutes(fastify, option) {
  const redis = option.redis;

  //========== LIST User Profiles (cache enabled, skip cache for search queries) ============
  fastify.get("/profiles/all/get", {
      preHandler: [fastify.authenticate, dataAccessLogger],
      schema: userProfileSchema.getUsersProfileSchema
  }, async (request, reply) => {
      const queryEntries = Object.entries(request.query || {})
        .filter(([, value]) => value !== undefined && value !== null && value !== "");
      
      const isSearch = queryEntries.some(([key]) => key === "search");

      // Skip cache if it's a search query
      if (isSearch) {
        const profiles = await userProfileController.getUsersProfile(request, reply);
        request.log.debug("Cache skipped due to search query, fetched from DB");
        return profiles;
      }

      const filterKey = queryEntries.length > 0
        ? queryEntries
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => {
              const normalizedValue = Array.isArray(value) ? value.join(",") : value;
              return `${key}:${key === "filter" ? normalizedValue.toLowerCase() : normalizedValue}`;
            })
            .join("|")
        : "all";
      const cacheKey = `userProfiles:list:${filterKey}`;

      let cachedProfiles;
      try {
          cachedProfiles = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedProfiles) {
          request.log.debug({ cacheKey }, "Cache hit for user profiles list");
          return reply.code(200).send(JSON.parse(cachedProfiles));
      }

      const profiles = await userProfileController.getUsersProfile(request, reply);
      if (reply.sent || !profiles) return;

      try {
          await redis.set(cacheKey, JSON.stringify(profiles), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return profiles;
  });

  // GET User Profile by ID (cache enabled)
  fastify.get("/profiles/:user_id/get", {
      preHandler: [fastify.authenticate, dataAccessLogger],
      schema: userProfileSchema.getProfileSchema
  }, async (request, reply) => {
      const cacheKey = `userProfile:${request.params.user_id}`;

      let cachedProfile;
      try {
          cachedProfile = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedProfile) {
          request.log.debug({ cacheKey }, "Cache hit for user profile by ID");
          return reply.code(200).send(JSON.parse(cachedProfile));
      }

      const profile = await userProfileController.getProfile(request, reply);
      if (reply.sent || !profile) return;

      try {
          await redis.set(cacheKey, JSON.stringify(profile), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return profile;
  });

  fastify.put("/profiles/create", 
    {
      preHandler: [
        fastify.authenticate,
        dataAccessLogger
      ],
      preValidation: [parseImageUpload],
      schema: userProfileSchema.createProfileSchema  
    }, async (request, reply) => {
      const result = await userProfileController.createProfile(request, reply);
      if (reply.statusCode < 400 && result?.user_id) {
        try {
          await invalidateUserProfilesCaches(redis);
          await redis.del(`userProfile:${result.user_id}`);
        } catch (err) {
          request.log.warn({ err }, "Failed to invalidate user profile caches after creation");
        }
      }
      return result;
    }
  );

  fastify.put("/profiles/update", { 
    preHandler: [
      fastify.authenticate, 
      checkUserProfile,
      dataAccessLogger
    ],
    preValidation: [parseImageUpload],
    schema: userProfileSchema.updateProfileSchema 
  }, async (request, reply) => {
    const result = await userProfileController.updateProfile(request, reply);
    // Invalidate cache after update
    try {
      await redis.del(`userProfile:${request.user._id}`);
      await invalidateUserProfilesCaches(redis);
    } catch (err) {
      request.log.warn({ err }, "Failed to invalidate user profile caches after update");
    }
    return result;
  });
}