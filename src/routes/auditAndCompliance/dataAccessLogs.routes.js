import { checkPatientRole, checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import * as dataAccessLogsSchema from "../../schemas/auditAndCompliance/dataAccessLogs.schema.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import { 
    getDataAccessLogs,
    getDataAccessLogsByUserId,
    getUserDataAccessLogs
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

    fastify.get("/audit/my-data-access-logs", {
        preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
        schema: dataAccessLogsSchema.getUserDataAccessLogsSchema,
    }, getUserDataAccessLogs);

}

export default dataAccessLogRoutes;
