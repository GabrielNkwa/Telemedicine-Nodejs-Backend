import {
  createPatientProfile,
  getPatientProfile,
  updatePatientProfile,
} from "../../controllers/userProfile/patient.controller.js";
import checkPatientRole from "../../middleware/roleStatus.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"

async function patientProfileRoutes(fastify, options) {
  fastify.post("/patient-profile/create", {preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole ]}, createPatientProfile);
  fastify.get("/patient-profile/:userId", {preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole ]}, getPatientProfile);
  fastify.put("/patient-profile/:profileId", {preHandler: [fastify.authenticate, checkUserProfile, checkPatientRole ]}, updatePatientProfile);
}

export default patientProfileRoutes;
