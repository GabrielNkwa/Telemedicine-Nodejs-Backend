import * as emailController from "../../controllers/email/email.controller.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function emailRoutes(fastify, option) {
    fastify.get('/verify-email', {preHandler: dataAccessLogger}, emailController.verifyEmail);
    fastify.post("/resend-verification", emailController.resendVerificationEmail);

}