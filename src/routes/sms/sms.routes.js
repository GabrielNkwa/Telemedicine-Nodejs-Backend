import * as smsController from "../../controllers/user/verifySms.controller.js"

export default async function smsRoutes(fastify, option) {
    // sms Routes
    fastify.post("/verify-phone", { preHandler: fastify.authenticate }, smsController.verifyPhoneNumber);
    fastify.post("/confirm-phone", { preHandler: fastify.authenticate }, async (request, reply) => {
        const result = await smsController.confirmPhoneVerification(request, reply);
        // Invalidate cache
        await option.redis.del(`user:${request.user._id}`);
        return result;
    });
}