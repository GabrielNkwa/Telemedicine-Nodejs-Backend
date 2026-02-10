import {
  createCounselorProfile,
  getCounselorProfile,
  updateCounselorProfile,
  verifyCounselorProfile,
} from "../../controllers/userProfile/counselor.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import checkCounselorRole from "../../middleware/roleStatus.middleware.js";

async function counselorProfileRoutes(fastify, options) {
  fastify.post("/counselor-profile/create", {preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole ]}, createCounselorProfile);
  fastify.get("/counselor-profile/:userId", {preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole ]}, getCounselorProfile);
  fastify.put("/counselor-profile/:profileId", {preHandler: [ fastify.authenticate, checkUserProfile, checkCounselorRole ]}, updateCounselorProfile);
  fastify.put("/counselor-profile/:profileId/verify", {preHandler: [ fastify.authenticate, checkUserProfile, checkAdminRole ]}, verifyCounselorProfile);
}

export default counselorProfileRoutes;
