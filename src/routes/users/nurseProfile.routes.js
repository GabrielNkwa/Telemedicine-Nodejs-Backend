import {
    createNurseProfile,
    getNurseProfile,
    updateNurseProfile,
    verifyNurseProfile,
} from "../../controllers/userProfile/nurse.controller.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import {checkNurseRole} from "../../middleware/roleStatus.middleware.js"

async function nurseProfileRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/nurse-profile/create", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole ]}, 
        async (request, reply) => {
            await redis.del(`nurseProfile:${request.user._id}`)
            return createNurseProfile(request, reply)
        }
    );

    fastify.get("/nurse-profile/:userId", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole ]}, 
        async (request, reply) => {
            const cacheKey = `nurseProfile:${request.params.userId}`;

            // try cache first
            const cacheNurseProfile = redis.get(cacheKey);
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

    fastify.put("/nurse-profile/:profileId", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole ]}, 
        async (request, reply) => {
            await redis.del(`nurseProfile:${request.user._id}`)
            return updateNurseProfile(request, reply);
        }
    );

    fastify.put("/nurse-profile/:user_id/verify", {preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole ]}, 
        async (request, reply) => {
            await redis.del(`nurseProfile:${request.params.user_id}`);
            return verifyNurseProfile(request, reply);
        }
    );
}

export default nurseProfileRoutes;
