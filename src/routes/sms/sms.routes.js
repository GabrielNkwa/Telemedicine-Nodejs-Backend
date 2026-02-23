import * as smsController from "../../controllers/user/verifySms.controller.js"

export default async function smsRoutes(fastify, option) {
    // sms Routes
    fastify.put("/sms/add-phone", {
        preHandler: fastify.authenticate
    }, smsController.submitPhoneNumber);

    fastify.put("/sms/update-phone", {
        preHandler: fastify.authenticate
    }, smsController.updatePhoneNumber);

    fastify.post("/sms/verify-phone", { 
        preHandler: fastify.authenticate 
    }, smsController.verifyPhoneNumber);

    fastify.post("/sms/confirm-phone", { 
        preHandler: fastify.authenticate 
    }, async (request, reply) => {
        const result = await smsController.confirmPhoneVerification(request, reply);
        // Invalidate cache
        await option.redis.del(`user:${request.user._id}`);
        return result;
    });
}