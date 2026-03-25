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

async function pharmacistProfileRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/pharmacist-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole, dataAccessLogger] }, 
        async (request, reply) => {
            await redis.del(`pharmacistProfile:${request.user._id}`)
            await redis.del(`pharmacistProfile:all`)
            return createPharmacistProfile(request, reply);
        }
    );

    fastify.get("/pharmacist-profile/all", { preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger] }, 
        async (request, reply) => {
            const cacheKey = `pharmacistProfile:all`

            //try cache first
            const cachedPharmacistsProfile = await redis.get(cacheKey)
            if (cachedPharmacistsProfile) {
                console.log("============================ CACHED pharmacists PROFILES ==============================");
                console.log(JSON.parse(cachedPharmacistsProfile));
                return reply.code(200).send(JSON.parse(cachedPharmacistsProfile));
            }

            // otherwise fetch from DB
            const pharmacistsProfile = await getPharmacistsProfile(request, reply);
            if (!pharmacistsProfile) return;
            //cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(pharmacistsProfile), "EX", 3600);

            console.log("============================ DB pharmacist PROFILE ==============================");
            console.log(pharmacistsProfile);
            
            return pharmacistsProfile;
        }
    )

    fastify.get("/pharmacist-profile/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger] }, 
        async (request, reply) => {
            const cacheKey = `pharmacistProfile:${request.params.userId}`

            //try cache first
            const cachedPharmacistProfile = await redis.get(cacheKey)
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

    fastify.put("/pharmacist-profile/:user_id", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole, dataAccessLogger] }, 
        async (request, reply) => {
            await redis.del(`pharmacistProfile:${request.params.user_id}`)
            await redis.del(`pharmacistProfile:all`)
            return updatePharmacistProfile(request, reply);
        }
    );

    fastify.put("/pharmacist-profile/:user_id/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger] }, 
        async (request, reply) => {
            await redis.del(`pharmacistProfile:${request.params.user_id}`);
            await redis.del(`pharmacistProfile:all`)
            return verifyPharmacistProfile(request, reply);
        }
    );
}

export default pharmacistProfileRoutes;
