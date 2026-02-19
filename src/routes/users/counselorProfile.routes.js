import {
  createCounselorProfile,
  getCounselorsProfile,
  getCounselorProfile,
  updateCounselorProfile,
  verifyCounselorProfile,
} from "../../controllers/userProfile/counselor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import {checkCounselorRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

async function counselorProfileRoutes(fastify, option) {
  const redis = option.redis;

  fastify.post("/counselor-profile/create", {preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole, dataAccessLogger ]}, 
    async (request, reply) => {
      await redis.del(`counselorProfile:${request.user._id}`)
      await redis.del(`counselorProfile:all`)
      return createCounselorProfile(request, reply);
    }
  );

  fastify.get("/counselor-profile/all", {preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ]},
    async (request, reply) => {
      const cacheKey = `counselorProfile:all`

      //try catch first
      const cacheConselorsProfile = await redis.get(cacheKey)
      if (cacheConselorsProfile) {
        console.log("============================ CACHED COUNSELORS PROFILE ==============================");
        console.log(JSON.parse(cacheConselorsProfile));
        return reply.code(200).send(JSON.parse(cacheConselorsProfile));
      }

      // Otherwise fetch fom DB
      const counselorsProfile = await getCounselorsProfile(request, reply);
      if (!counselorsProfile) return;
      // Cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(counselorsProfile), "EX", 3600);
      console.log("============================ DB COUNSELOR PROFILE ==============================");
      console.log(counselorsProfile);

      return counselorsProfile;
    }
  )
  
  fastify.get("/counselor-profile/:userId", {preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ]}, 
    async (request, reply) => {
      const cacheKey = `counselorProfile:${request.params.userId}`;

      //Try Cache first
      const cacheConselorprofile = await redis.get(cacheKey)
      if (cacheConselorprofile) {
        console.log("============================ CACHED COUNSELOR PROFILE ==============================");
        console.log(JSON.parse(cacheConselorprofile));
        return reply.code(200).send(JSON.parse(cacheConselorprofile));
      }

      // Otherwise fetch fom DB
      const counselorProfile = await getCounselorProfile(request, reply);
      if (!counselorProfile) return;
      // Cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(counselorProfile), "EX", 3600);
      console.log("============================ DB COUNSELOR PROFILE ==============================");
      console.log(counselorProfile);

      return counselorProfile;
    }
  );

  fastify.put("/counselor-profile/:user_id", {preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole, dataAccessLogger ]}, 
    async (request, reply) => {
      await redis.del(`counselorProfile:${request.params.user_id}`)
      await redis.del(`counselorProfile:all`)
      return updateCounselorProfile(request, reply);
    }
  );

  fastify.put("/counselor-profile/:user_id/verify", {preHandler: [ fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger ]}, 
    async (request, reply) => {
      await redis.del(`counselorProfile:${request.params.user_id}`);
      await redis.del(`counselorProfile:all`)
      return verifyCounselorProfile(request, reply);
    }
  );
}

export default counselorProfileRoutes;
