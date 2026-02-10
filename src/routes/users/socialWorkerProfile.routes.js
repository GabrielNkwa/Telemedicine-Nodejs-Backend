import {
  createSocialWorkerProfile,
  getSocialWorkerProfile,
  updateSocialWorkerProfile,
} from "../../controllers/userProfile/socialWorker.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import {checkSocialWorkerRole} from "../../middleware/roleStatus.middleware.js"

async function socialWorkerProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/social-worker-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole ] }, 
    async (request, reply) => {
      await redis.del(`socialWorker:${request.user._id}:Profile`);
      return createSocialWorkerProfile(request, reply);
    }
  );

  fastify.get("/social-worker-profiles/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole ] }, 
    async (request, reply) => {
      const cacheKey = `socialWorker:${request.params.userId}:Profile`;

      //try cache first
      const cachedSocailWorker = redis.get(cacheKey)
      if (cachedSocailWorker) {
        console.log("============================ CACHED Social worker PROFILE ==============================");
        console.log(JSON.parse(cachedSocailWorker));
        return reply.code(200).send(JSON.parse(cachedSocailWorker));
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
  fastify.put("/social-worker-profiles/:user_id", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole ] }, updateSocialWorkerProfile);
}

export default socialWorkerProfileRoutes;
