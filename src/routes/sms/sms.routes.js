import * as smsController from "../../controllers/user/verifySms.controller.js"

export default async function smsRoutes(fastify, option) {
    // sms Routes
    fastify.put("/sms/add-phone", {
        preHandler: fastify.authenticate
    }, async (request, reply) => {
        await smsController.submitPhoneNumber(request, reply);
        if (reply.statusCode === 201) {
            await option.redis.del(`user:${request.user._id}`);
        }
    });

    fastify.put("/sms/update-phone", {
        preHandler: fastify.authenticate
    }, async (request, reply) => {
        await smsController.updatePhoneNumber(request, reply);
        if (reply.statusCode === 200) {
            await option.redis.del(`user:${request.user._id}`);
        }
    });

    fastify.post("/sms/verify-phone", { 
        preHandler: fastify.authenticate 
    }, smsController.verifyPhoneNumber);

    fastify.post("/sms/confirm-phone", { 
        preHandler: fastify.authenticate 
    }, async (request, reply) => {
        await smsController.confirmPhoneVerification(request, reply);
        if (reply.statusCode === 200) {
            await option.redis.del(`user:${request.user._id}`);
        }
    });
}