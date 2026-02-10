import {
    createPharmacistProfile,
    getPharmacistProfile,
    updatePharmacistProfile,
    verifyPharmacistProfile,
} from "../../controllers/userProfile/pharmacist.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import {checkPharmacistRole} from "../../middleware/roleStatus.middleware.js"

async function pharmacistProfileRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/pharmacist-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole] }, 
        async (request, reply) => {
            await redis.del(`pharmacistProfile:${request.user._id}`)
            return createPharmacistProfile(request, reply);
        }
    );

    fastify.get("/pharmacist-profile/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole] }, 
        async (request, reply) => {
            const cacheKey = `pharmacistProfile:${request.params.userId}`

            //try cache first
            const cachedPharmacistProfile = redis.get(cacheKey)
            if (cachedPharmacistProfile) {
                console.log("============================ CACHED pharmacist PROFILE ==============================");
                console.log(JSON.parse(cachedPharmacistProfile));
                return reply.code(200).send(JSON.parse(cachedPharmacistProfile));
            }

            // otherwise fetch from DB
            const pharmacistProfile = await getPharmacistProfile(request, reply);
            if (!pharmacistProfile) return;
            //cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(pharmacistProfile), "EX", 3600);

            console.log("============================ DB pharmacist PROFILE ==============================");
            console.log(pharmacistProfile);
            
            return pharmacistProfile;
        }
    );

    fastify.put("/pharmacist-profile/:profileId", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole] }, 
        async (request, reply) => {
            await redis.del(`pharmacistProfile:${request.user._id}`)
            return updatePharmacistProfile(request, reply);
        }
    );

    fastify.put("/pharmacist-profile/:user_id/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole] }, 
        async (request, reply) => {
            await redis.del(`pharmacistProfile:${request.params.user_id}`);
            return verifyPharmacistProfile(request, reply);
        }
    );
}

export default pharmacistProfileRoutes;
