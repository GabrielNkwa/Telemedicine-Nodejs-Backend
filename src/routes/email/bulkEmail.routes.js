// routes/emailRoutes.js
import * as bulkEmailSchema from "../../schemas/email/bulkEmail.schema.js";
import * as bulkEmailController from "../../controllers/email/bulkEmail.controller.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import parseImageUpload from "../../middleware/imageUpload.middleware.js"


export default async function bulkEmailRoutes(fastify) {
    fastify.post("/admins/emails/send-bulk", {
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: bulkEmailSchema.createBulkEmailSchema
    }, bulkEmailController.sendBulkEmail);

    fastify.post("/admins/emails/send-users", {
        preHandler: [fastify.authenticate, checkAdminRole, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: bulkEmailSchema.createUserEmailSchema
    }, bulkEmailController.sendEmailToUsers);
}
