import {
    createPharmacistProfile,
    getPharmacistsProfile,
    getPharmacistProfile,
    updatePharmacistProfile,
    verifyPharmacistProfile,
} from "../../controllers/userProfile/pharmacist.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import {checkPharmacistRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import * as pharmacistProfileSchema from "../../schemas/userProfiles/pharmacistProfile.schema.js"

async function invalidatePharmacistProfileCaches(redis) {
  const stream = redis.scanStream({ match: "pharmacistProfile:all:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}


async function pharmacistProfileRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/profiles/pharmacist/create", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole, dataAccessLogger], 
            schema: pharmacistProfileSchema.createPharmacistProfileSchema
        }, 
        async (request, reply) => {
            const result = await createPharmacistProfile(request, reply);
            if (result) {
                try {
                    await redis.del(`pharmacistProfile:${request.user._id}`);
                    await redis.del(`pharmacistProfile:all`);
                    await invalidatePharmacistProfileCaches(redis);
                } catch (err) {
                    request.log.warn({ err }, "Failed to invalidate pharmacist profile caches after creation");
                }
            }
            return result;
        }
    );

    // LIST Pharmacist Profiles (cache enabled, paginated)
    fastify.get("/profiles/pharmacist/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: pharmacistProfileSchema.getPharmacistsProfileSchema
    }, async (request, reply) => {
        const page = request.query.page || 1;
        const limit = request.query.limit || 10;
        const cacheKey = `pharmacistProfile:all:${page}_${limit}`;

        let cachedPharmacistsProfile;
        try {
            cachedPharmacistsProfile = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedPharmacistsProfile) {
            request.log.debug({ cacheKey }, "Cache hit for pharmacists profiles list");
            return reply.code(200).send(JSON.parse(cachedPharmacistsProfile));
        }

        const pharmacistsProfile = await getPharmacistsProfile(request, reply);
        if (reply.sent || !pharmacistsProfile) return;

        try {
            await redis.set(cacheKey, JSON.stringify(pharmacistsProfile), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return pharmacistsProfile;
    });


    // GET Pharmacist Profile by User ID (cache enabled)
    fastify.get("/profiles/pharmacist/:user_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: pharmacistProfileSchema.getPharmacistProfileSchema
    }, async (request, reply) => {
        const cacheKey = `pharmacistProfile:${request.params.user_id}`;

        let cachedPharmacistProfile;
        try {
            cachedPharmacistProfile = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedPharmacistProfile) {
            request.log.debug({ cacheKey }, "Cache hit for pharmacist profile by ID");
            return reply.code(200).send(JSON.parse(cachedPharmacistProfile));
        }

        const pharmacistProfile = await getPharmacistProfile(request, reply);
        if (reply.sent || !pharmacistProfile) return;

        try {
            await redis.set(cacheKey, JSON.stringify(pharmacistProfile), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return pharmacistProfile;
    });

    fastify.put("/profiles/pharmacist/:user_id/update", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole, dataAccessLogger],
            schema: pharmacistProfileSchema.updatePharmacistProfileSchema
        }, 
        async (request, reply) => {
            const result = await updatePharmacistProfile(request, reply);
            if (result) {
                try {
                    await redis.del(`pharmacistProfile:${request.params.user_id}`);
                    await redis.del(`pharmacistProfile:all`);
                    await invalidatePharmacistProfileCaches(redis);
                } catch (err) {
                    request.log.warn({ err }, "Failed to invalidate pharmacist profile caches after update");
                }
            }
            return result;
        }
    );

    fastify.put("/profiles/pharmacist/:user_id/verify", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger],
        schema: pharmacistProfileSchema.verifyPharmacistProfileSchema
        }, 
        async (request, reply) => {
            const result = await verifyPharmacistProfile(request, reply);
            if (result) {
                try {
                    await redis.del(`pharmacistProfile:${request.params.user_id}`);
                    await redis.del(`pharmacistProfile:all`);
                    await invalidatePharmacistProfileCaches(redis);
                } catch (err) {
                    request.log.warn({ err }, "Failed to invalidate pharmacist profile caches after verification");
                }
            }
            return result;
        }
    );

}

export default pharmacistProfileRoutes;
