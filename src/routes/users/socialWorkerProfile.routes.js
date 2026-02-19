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

async function socialWorkerProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/social-worker-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole, dataAccessLogger ] }, 
    async (request, reply) => {
      await redis.del(`socialWorker:${request.user._id}:Profile`);
      await redis.del(`socialWorkerProfile:all`)
      return createSocialWorkerProfile(request, reply);
    }
  );

  fastify.get("/social-worker-profiles/all", { preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ] }, 
    async (request, reply) => {
      const cacheKey = `socialWorkerProfile:all`

      //try cache first
      const cachedSocailWorkers = await redis.get(cacheKey)
      if (cachedSocailWorkers) {
        console.log("============================ CACHED Social workers PROFILES ==============================");
        console.log(JSON.parse(cachedSocailWorkers));
        return reply.code(200).send(JSON.parse(cachedSocailWorkers));
      }

      //otherwise fetch from DB
      const socialWorkersProfile = await getSocialWorkersProfile(request, reply);
      if (!socialWorkersProfile) return;
      //cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(socialWorkersProfile), "EX", 3600);
      console.log("============================ DB Social workers PROFILES ==============================");
      console.log(socialWorkersProfile);
      
      return socialWorkersProfile;
    }
  )

  fastify.get("/social-worker-profiles/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ] }, 
    async (request, reply) => {
      const cacheKey = `socialWorker:${request.params.userId}:Profile`;

      //try cache first
      const cachedSocialWorker = await redis.get(cacheKey)
      if (cachedSocialWorker) {
        console.log("============================ CACHED Social worker PROFILE ==============================");
        console.log(JSON.parse(cachedSocialWorker));
        return reply.code(200).send(JSON.parse(cachedSocialWorker));
      }

      //otherwise fetch from DB
      const socialWorkerProfile = await getSocialWorkerProfile(request, reply);
      if (!socialWorkerProfile) return;
      //cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(socialWorkerProfile), "EX", 3600);
      console.log("============================ DB Social worker PROFILE ==============================");
      console.log(socialWorkerProfile);
      
      return socialWorkerProfile;
    }
  );

  fastify.put("/social-worker-profiles/:user_id", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole, dataAccessLogger ] }, 
    async (request, reply) => {
      await redis.del(`socialWorker:${request.params.user_id}:Profile`)
      await redis.del(`socialWorkerProfile:all`)
      return updateSocialWorkerProfile(request, reply);
    }
  );

  fastify.put("/social-worker-profiles/:user_id/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger] }, 
    async (request, reply) => {
        await redis.del(`socialWorker:${request.params.user_id}:Profile`)
        await redis.del(`socialWorkerProfile:all`)
        return verifySocialWorkerProfile(request, reply);
    }
  );
}

export default socialWorkerProfileRoutes;
