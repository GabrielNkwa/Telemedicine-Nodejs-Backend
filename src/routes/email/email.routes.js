import * as emailController from "../../controllers/email/email.controller.js"
import * as emailSchema from "../../schemas/email/email.schema.js"

export default async function emailRoutes(fastify, option) {
    fastify.get('/verify-email', {
        schema: emailSchema.verifyEmailSchema
    }, emailController.verifyEmail);

    fastify.post('/verify-email-otp', {
        schema: emailSchema.verifyEmailOtpSchema
    }, emailController.verifyEmailOtp);

    fastify.get('/check-verification-status', {
        schema: emailSchema.checkVerificationStatusSchema
    }, emailController.checkVerificationStatus);

    fastify.post("/resend-verification", {
        schema: emailSchema.resendVerificationEmailSchema
    }, emailController.resendVerificationEmail);

}
