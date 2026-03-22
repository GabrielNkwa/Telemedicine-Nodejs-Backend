import * as emailController from "../../controllers/email/email.controller.js"
import * as emailSchema from "../../schemas/email/email.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function emailRoutes(fastify, option) {
    fastify.get('/verify-email', {
        preHandler: dataAccessLogger,
        schema: emailSchema.verifyEmailSchema
    }, emailController.verifyEmail);

    fastify.post("/resend-verification", {
        preHandler: dataAccessLogger,
        schema: emailSchema.resendVerificationEmailSchema
    }, emailController.resendVerificationEmail);

}