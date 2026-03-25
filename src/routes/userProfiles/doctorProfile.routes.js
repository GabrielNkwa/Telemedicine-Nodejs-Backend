import {
  createDoctorProfile,
  getDoctorsProfile,
  getDoctorProfile,
  updateDoctorProfile,
  verifyDoctorProfile,
} from "../../controllers/userProfile/doctor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import {checkDoctorRole, checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

async function doctorProfileRoutes(fastify, option) {
  const redis = option.redis;
  
  fastify.post("/doctor-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole, dataAccessLogger] }, 
    async (request, reply) => {
      await redis.del(`doctorProfile:${request.user._id}`)
      await redis.del(`doctorProfile:all`)
      return createDoctorProfile(request, reply);
    }
  );

  fastify.get("/doctor-profile/all", { preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]}, 
    async (request, reply) => {
      const cacheKey = `doctorProfile:all`

      // Try cache first
      const cacheDoctorsProfile = await redis.get(cacheKey);
      if (cacheDoctorsProfile) {
        console.log("============================ CACHED Doctors PROFILES ==============================");
        console.log(JSON.parse(cacheDoctorsProfile));
        return reply.code(200).send(JSON.parse(cacheDoctorsProfile));
      }

      // otherwise fetch from DB
      const doctorsProfile = await getDoctorsProfile(request, reply);
      if (!doctorsProfile) return;
      //Cache for 1 hour
      await redis.set(cacheKey, JSON.stringify(doctorsProfile), "EX", 3600);
      console.log("============================ DB Doctors PROFILES ==============================");
      console.log(doctorsProfile);

      return doctorsProfile;
    }
  )

  fastify.get("/doctor-profile/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]}, 
    async (request, reply) => {
      const cacheKey = `doctorProfile:${request.params.userId}`;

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

  fastify.put("/doctor-profile/:user_id/update",{ preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole, dataAccessLogger]}, 
    async (request, reply) => {
      await redis.del(`doctorProfile:${request.params.user_id}`)
      await redis.del(`doctorProfile:all`)
      return updateDoctorProfile(request, reply);
    }
  );

  fastify.put("/doctor-profile/:user_id/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, dataAccessLogger]}, 
    async (request, reply) => {
      await redis.del(`doctorProfile:${request.params.user_id}`)
      await redis.del(`doctorProfile:all`)
      return verifyDoctorProfile(request, reply);
    }
  );
}

export default doctorProfileRoutes;
