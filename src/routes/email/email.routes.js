
import * as emailController from "../../controllers/email/email.controller.js"

export default async function emailRoutes(fastify, option) {
    fastify.get('/verify-email', emailController.verifyEmail);
    fastify.post("/resend-verification", emailController.resendVerificationEmail);

}