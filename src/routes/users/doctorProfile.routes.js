import {
  createDoctorProfile,
  getDoctorProfile,
  updateDoctorProfile,
  verifyDoctorProfile,
} from "../../controllers/userProfile/doctor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import {checkDoctorRole} from "../../middleware/roleStatus.middleware.js";

async function doctorProfileRoutes(fastify, option) {
  const redis = option.redis;
  
  fastify.post("/doctor-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole] }, 
    async (request, reply) => {
      await redis.del(`doctorProfile:${request.user._id}`)
      return createDoctorProfile(request, reply);
    }
  );

  fastify.get("/doctor-profile/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole]}, 
    async (request, reply) => {
      const cacheKey = `doctorProfile:${request.user._id}`;

      // Try cache first
      const cacheDoctorProfile = await redis.get(cacheKey);
      if (cacheDoctorProfile) {
        console.log("============================ CACHED Doctor PROFILE ==============================");
        console.log(JSON.parse(cacheDoctorProfile));
        return reply.code(200).send(JSON.parse(cacheDoctorProfile));
      }

      // otherwise fetch from DB
      const doctorProfile = await getDoctorProfile(request, reply);
      if (!doctorProfile) return;
      //Cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(doctorProfile), "EX", 3600);
      console.log("============================ DB Doctor PROFILE ==============================");
      console.log(doctorProfile);

      return doctorProfile;
    }
  );

  fastify.put("/doctor-profile/:profileId",{ preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole]}, 
    async (request, reply) => {
      await redis.del(`doctorProfile:${request.user._id}`)
      return updateDoctorProfile(request, reply);
    }
  );

  fastify.put("/doctor-profile/:user_id/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole]}, 
    async (request, reply) => {
      await redis.del(`doctorProfile:${request.params.user_id}`)
      return verifyDoctorProfile(request, reply);
    }
  );
}

export default doctorProfileRoutes;
