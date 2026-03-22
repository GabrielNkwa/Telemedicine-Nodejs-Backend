import { checkPatientRole, checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import * as auditLogsSchema from "../../schemas/auditAndCompliance/auditLogs.schema.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import { 
    getAuditLogs,
    getAuditByUserId
} from "../../controllers/auditAndCompliance/auditLog.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

async function auditLogRoutes(fastify, options) {

    fastify.get("/audit-logs/all", {
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: auditLogsSchema.getAuditLogsSchema
    }, getAuditLogs);

    fastify.get("/audit-logs/user/:user_id", {
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        schema: auditLogsSchema.getAuditByUserIdSchema
    }, getAuditByUserId);

}

export default auditLogRoutes;
