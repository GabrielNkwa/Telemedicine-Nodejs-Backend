import * as smsController from "../../controllers/user/verifySms.controller.js"

export default async function smsRoutes(fastify, option) {
    // sms Routes
    fastify.post("/verify-phone", { preHandler: fastify.authenticate }, smsController.verifyPhoneNumber);
    fastify.post("/confirm-phone", { preHandler: fastify.authenticate }, smsController.confirmPhoneVerification);
}