import * as platformFeeController from "../../controllers/platform/platformFee.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import checkAdminRole, { superAdmin } from "../../middleware/isAdmin.middleware.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js"
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js"

export default async function platformConfigRoutes(fastify, option) {
    // ===================== Platform Fee Routes =====================
    fastify.get("/platform/platform-fee", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger] 
    }, async (request, reply) => {
        return platformFeeController.getPlatformFee(request, reply);
    });

    fastify.post("/platform/admin/platform-fee/update", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, superAdmin, dataAccessLogger] 
    }, async (request, reply) => {
        return platformFeeController.updatePlatformFee(request, reply);
    });
}
