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

async function nurseProfileRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/nurse-profile/create", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole, dataAccessLogger ]}, 
        async (request, reply) => {
            await redis.del(`nurseProfile:${request.user._id}`)
            await redis.del(`nurseProfile:all`)
            return createNurseProfile(request, reply)
        }
    );

    fastify.get("/nurse-profile/all", {preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ]}, 
        async (request, reply) => {
            const cacheKey = `nurseProfile:all`;

            // try cache first
            const cacheNursesProfile = await redis.get(cacheKey);
            if (cacheNursesProfile) {
                console.log("============================ CACHED Nurses PROFILES ==============================");
                console.log(JSON.parse(cacheNursesProfile));
                return reply.code(200).send(JSON.parse(cacheNursesProfile));
            }

            // otherwise fetch from DB
            const nursesProfile = await getNursesProfile(request, reply);
            if (!nursesProfile) return;
            // cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(nursesProfile), "EX", 3600);
            console.log("============================ DB Nurses PROFILES ==============================");
            console.log(nursesProfile);

            return nursesProfile;
        }
    )

    fastify.get("/nurse-profile/:userId", {preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ]}, 
        async (request, reply) => {
            const cacheKey = `nurseProfile:${request.params.userId}`;

            // try cache first
            const cacheNurseProfile = await redis.get(cacheKey);
            if (cacheNurseProfile) {
                console.log("============================ CACHED Nurse PROFILE ==============================");
                console.log(JSON.parse(cacheNurseProfile));
                return reply.code(200).send(JSON.parse(cacheNurseProfile));
            }

            // otherwise fetch from DB
            const nurseProfile = await getNurseProfile(request, reply);
            if (!nurseProfile) return;
            // cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(nurseProfile), "EX", 3600);
            console.log("============================ DB Nurse PROFILE ==============================");
            console.log(nurseProfile);

            return nurseProfile;
        }
    );

    fastify.put("/nurse-profile/:user_id", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole, dataAccessLogger ]}, 
        async (request, reply) => {
            await redis.del(`nurseProfile:${request.params.user_id}`)
            await redis.del(`nurseProfile:all`)
            return updateNurseProfile(request, reply);
        }
    );

    fastify.put("/nurse-profile/:user_id/verify", {preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger ]}, 
        async (request, reply) => {
            await redis.del(`nurseProfile:${request.params.user_id}`);
            await redis.del(`nurseProfile:all`)
            return verifyNurseProfile(request, reply);
        }
    );
}

export default nurseProfileRoutes;
