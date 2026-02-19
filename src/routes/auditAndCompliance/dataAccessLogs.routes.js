import { checkPatientRole, checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import { 
    getDataAccessLogs,
    getDataAccessLogsByUserId
} from "../../controllers/auditAndCompliance/dataAccessLogs.controller.js";

async function dataAccessLogRoutes(fastify, options) {

    fastify.get("/data-access-logs/all", {
        preHandler: [fastify.authenticate, checkAdminRole],
    }, getDataAccessLogs);

    fastify.get("/data-access-logs/user/:user_id", {
        preHandler: [fastify.authenticate, checkAdminRole],
    }, getDataAccessLogsByUserId);

}

export default dataAccessLogRoutes;
