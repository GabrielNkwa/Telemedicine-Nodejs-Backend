import {
  createSocialWorkerProfile,
  getSocialWorkerProfile,
  updateSocialWorkerProfile,
} from "../../controllers/userProfile/socialWorker.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkSocialWorkerRole from "../../middleware/roleStatus.middleware.js"

async function socialWorkerProfileRoutes(fastify, options) {
  fastify.post("/social-worker-profiles", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole ] }, createSocialWorkerProfile);
  fastify.get("/social-worker-profiles/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole ] }, getSocialWorkerProfile);
  fastify.put("/social-worker-profiles/:profileId", { preHandler: [fastify.authenticate, checkUserProfile, checkSocialWorkerRole ] }, updateSocialWorkerProfile);
}

export default socialWorkerProfileRoutes;
