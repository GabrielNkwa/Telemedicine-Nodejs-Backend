import {
  createDoctorProfile,
  getDoctorProfile,
  updateDoctorProfile,
  verifyDoctorProfile,
} from "../../controllers/userProfile/doctor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import checkDoctorRole from "../../middleware/roleStatus.middleware.js";

async function doctorProfileRoutes(fastify, options) {
  fastify.post("/doctor-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole] }, createDoctorProfile);
  fastify.get("/doctor-profile/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole]}, getDoctorProfile);
  fastify.put("/doctor-profile/:profileId",{ preHandler: [fastify.authenticate, checkUserProfile, checkDoctorRole]}, updateDoctorProfile);
  fastify.put("/doctor-profile/:profileId/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole]}, verifyDoctorProfile);
}

export default doctorProfileRoutes;
