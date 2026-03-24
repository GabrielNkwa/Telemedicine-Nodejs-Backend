import * as smsController from "../../controllers/sms/verifySms.controller.js"
import * as smsSchema from "../../schemas/sms/sms.schema.js"

export default async function smsRoutes(fastify, option) {
    // sms Routes
    fastify.put("/sms/add-phone", {
        preHandler: fastify.authenticate,
        schema: smsSchema.addPhoneNumberSchema
    }, async (request, reply) => {
        await smsController.submitPhoneNumber(request, reply);
        if (reply.statusCode === 201) {
            await option.redis.del(`user:${request.user._id}`);
        }
    });

    fastify.put("/sms/update-phone", {
        preHandler: fastify.authenticate,
        schema: smsSchema.updatePhoneNumberSchema
    }, async (request, reply) => {
        await smsController.updatePhoneNumber(request, reply);
        if (reply.statusCode === 200) {
            await option.redis.del(`user:${request.user._id}`);
        }
    });

    fastify.post("/sms/verify-phone", { 
        preHandler: fastify.authenticate,
        schema: smsSchema.verifyPhoneNumberSchema 
    }, smsController.verifyPhoneNumber);

    fastify.post("/sms/confirm-phone", { 
        preHandler: fastify.authenticate,
        schema: smsSchema.confirmPhoneVerificationSchema 
    }, async (request, reply) => {
        await smsController.confirmPhoneVerification(request, reply);
        if (reply.statusCode === 200) {
            await option.redis.del(`user:${request.user._id}`);
        }
    });
}