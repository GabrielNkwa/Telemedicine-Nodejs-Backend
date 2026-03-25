import {
    createNurseProfile,
    getNursesProfile,
    getNurseProfile,
    updateNurseProfile,
    verifyNurseProfile,
} from "../../controllers/userProfile/nurse.controller.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import {checkNurseRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import * as nurseProfileSchema from "../../schemas/userProfiles/nurseProfile.schema.js"

async function invalidateNurseProfileCaches(redis) {
  const stream = redis.scanStream({ match: "nurseProfile:all:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

async function nurseProfileRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/profiles/nurse/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole, dataAccessLogger ],
        schema: nurseProfileSchema.createNurseProfileSchema
    }, 
        async (request, reply) => {
            const result = await createNurseProfile(request, reply)
            try {
                await redis.del(`nurseProfile:${request.user._id}`)
                await redis.del(`nurseProfile:all`)
                await invalidateNurseProfileCaches(redis)
            } catch (err) {
                request.log.warn({ err }, "Failed to invalidate nurse profile caches");
            }
            return result;
        }
    );

    // LIST Nurse Profiles (cache enabled, paginated)
    fastify.get("/profiles/nurse/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: nurseProfileSchema.getNursesProfileSchema
    }, async (request, reply) => {
        const page = request.query.page || 1;
        const limit = request.query.limit || 10;
        const cacheKey = `nurseProfile:all:${page}_${limit}`;

        let cachedNursesProfile;
        try {
            cachedNursesProfile = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedNursesProfile) {
            request.log.debug({ cacheKey }, "Cache hit for nurses profiles list");
            return reply.code(200).send(JSON.parse(cachedNursesProfile));
        }

        const nursesProfile = await getNursesProfile(request, reply);
        if (reply.sent || !nursesProfile) return;

        try {
            await redis.set(cacheKey, JSON.stringify(nursesProfile), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return nursesProfile;
    });

    // GET Nurse Profile by User ID (cache enabled)
    fastify.get("/profiles/nurse/:user_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: nurseProfileSchema.getNurseProfileSchema
    }, async (request, reply) => {
        const cacheKey = `nurseProfile:${request.params.user_id}`;

        let cachedNurseProfile;
        try {
            cachedNurseProfile = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedNurseProfile) {
            request.log.debug({ cacheKey }, "Cache hit for nurse profile by ID");
            return reply.code(200).send(JSON.parse(cachedNurseProfile));
        }

        const nurseProfile = await getNurseProfile(request, reply);
        if (reply.sent || !nurseProfile) return;

        try {
            await redis.set(cacheKey, JSON.stringify(nurseProfile), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return nurseProfile;
    });

    fastify.put("/profiles/nurse/:user_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole, dataAccessLogger ],
        schema: nurseProfileSchema.updateNurseProfileSchema
    }, 
        async (request, reply) => {
            const result = await updateNurseProfile(request, reply);
            try {
                await redis.del(`nurseProfile:${request.params.user_id}`)
                await redis.del(`nurseProfile:all`)
                await invalidateNurseProfileCaches(redis)
            } catch (err) {
                request.log.warn({ err }, "Failed to invalidate nurse profile update caches");
            }
            return result;
        }
    );

    fastify.put("/profiles/nurse/:user_id/verify", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger ],
        schema: nurseProfileSchema.verifyNurseProfileSchema
    }, 
        async (request, reply) => {
            const result = await verifyNurseProfile(request, reply);
            try {
                await redis.del(`nurseProfile:${request.params.user_id}`);
                await redis.del(`nurseProfile:all`)
                await invalidateNurseProfileCaches(redis)
            } catch (err) {
                request.log.warn({ err }, "Failed to invalidate nurse profile caches");
            }
            return result;
        }
    );
}

export default nurseProfileRoutes;
