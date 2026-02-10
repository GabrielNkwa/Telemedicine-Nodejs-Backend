import {
    createNurseProfile,
    getNurseProfile,
    updateNurseProfile,
    verifyNurseProfile,
} from "../../controllers/userProfile/nurse.controller.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkNurseRole from "../../middleware/roleStatus.middleware.js"

async function nurseProfileRoutes(fastify, options) {
    fastify.post("/nurse-profile/create", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole ]}, createNurseProfile);
    fastify.get("/nurse-profile/:userId", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole ]}, getNurseProfile);
    fastify.put("/nurse-profile/:profileId", {preHandler: [fastify.authenticate, checkUserProfile, checkNurseRole ]}, updateNurseProfile);
    fastify.put("/nurse-profile/:profileId/verify", {preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole ]}, verifyNurseProfile);
}

export default nurseProfileRoutes;
