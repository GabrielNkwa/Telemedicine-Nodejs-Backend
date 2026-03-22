import { checkPatientRole, checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import * as dataAccessLogsSchema from "../../schemas/auditAndCompliance/dataAccessLogs.schema.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import { 
    getDataAccessLogs,
    getDataAccessLogsByUserId
} from "../../controllers/auditAndCompliance/dataAccessLogs.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

async function dataAccessLogRoutes(fastify, options) {

    fastify.get("/data-access-logs/all", {
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: dataAccessLogsSchema.getDataAccessLogsSchema
    }, getDataAccessLogs);

    fastify.get("/data-access-logs/user/:user_id", {
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: dataAccessLogsSchema.getDataAccessLogsByUserIdSchema
    }, getDataAccessLogsByUserId);

}

export default dataAccessLogRoutes;
