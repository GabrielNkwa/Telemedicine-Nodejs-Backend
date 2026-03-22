import { checkActiveRole, checkPatientRole } from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import * as consentRecordSchema from "../../schemas/auditAndCompliance/consentRecord.schema.js"
import {
  createConsentRecord,
  getPatientConsents,
  revokeConsent,
  updateConsent
} from "../../controllers/auditAndCompliance/consentRecord.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"


export default async function consentRecordsRoutes(fastify, options) {
  const redis = options.redis;

  // Create consent
  fastify.post("/consents/create", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: consentRecordSchema.createConsentSchema
  }, async (request, reply) => {
    await redis.del(`consents:user:${request.user._id}`);
    return createConsentRecord(request, reply);
  });

  // Get patient consents
  fastify.get("/consents/user/:userId", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: consentRecordSchema.getPatientConsentsSchema
  }, async (request, reply) => {
    const cacheKey = `consents:user:${request.params.userId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      console.log("============ cached consents =============")
      console.log(cached)
      return reply.code(200).send(JSON.parse(cached));
    }
    const consents = await getPatientConsents(request, reply);
    if (consents) {
      console.log("========= db consents ==========")
      console.log(consents)
      await redis.set(cacheKey, JSON.stringify(consents), "EX", 3600);
    }
    return consents;
  });

  // Revoke consent
  fastify.patch("/consents/:consentId/revoke", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: consentRecordSchema.revokeConsentSchema
  }, async (request, reply) => {
    await redis.del(`consents:user:${request.user._id}`);
    return revokeConsent(request, reply);
  });

  // Update consent
  fastify.put("/consents/:consentId/update", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: consentRecordSchema.updateConsentSchema
  }, async (request, reply) => {
    await redis.del(`consents:user:${request.user._id}`);
    return updateConsent(request, reply);
  });
}
