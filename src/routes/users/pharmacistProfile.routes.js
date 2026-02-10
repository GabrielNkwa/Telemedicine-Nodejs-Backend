import {
    createPharmacistProfile,
    getPharmacistProfile,
    updatePharmacistProfile,
    verifyPharmacistProfile,
} from "../../controllers/userProfile/pharmacist.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import checkPharmacistRole from "../../middleware/roleStatus.middleware.js"

async function pharmacistProfileRoutes(fastify, options) {
    fastify.post("/pharmacist-profile/create", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole] }, createPharmacistProfile);
    fastify.get("/pharmacist-profile/:userId", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole] }, getPharmacistProfile);
    fastify.put("/pharmacist-profile/:profileId", { preHandler: [fastify.authenticate, checkUserProfile, checkPharmacistRole] }, updatePharmacistProfile);
    fastify.put("/pharmacist-profile/:profileId/verify", { preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole] }, verifyPharmacistProfile);
}

export default pharmacistProfileRoutes;
