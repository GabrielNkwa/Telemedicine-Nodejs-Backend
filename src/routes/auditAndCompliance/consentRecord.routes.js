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
    const result = await createConsentRecord(request, reply);
    
    try {
      await redis.del(`consents:user:${request.user._id}`);
    } catch (err) {
      request.log.warn({ err }, "Redis DEL failed during consent create");
    }
    
    return result;
  });

  // Get patient consents (cache enabled)
  fastify.get("/consents/user/:user_id", {
      preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
      schema: consentRecordSchema.getPatientConsentsSchema
  }, async (request, reply) => {
      const cacheKey = `consents:user:${request.params.user_id}`;

      let cachedConsents;
      try {
          cachedConsents = await redis.get(cacheKey);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
      }

      if (cachedConsents) {
          request.log.debug({ cacheKey }, "Cache hit for patient consents");
          return reply.code(200).send(JSON.parse(cachedConsents));
      }

      const consents = await getPatientConsents(request, reply);
      if (reply.sent || !consents) return;

      try {
          await redis.set(cacheKey, JSON.stringify(consents), "EX", 3600);
      } catch (err) {
          request.log.warn({ err, cacheKey }, "Redis SET failed");
      }
      request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

      return consents;
  });

  // Revoke consent
  fastify.put("/consents/:id/revoke", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: consentRecordSchema.revokeConsentSchema
  }, async (request, reply) => {
    const result = await revokeConsent(request, reply);
   
    try {
      await redis.del(`consents:user:${request.user._id}`);
    } catch (err) {
      request.log.warn({ err }, "Redis DEL failed during consent revoke");
    }
    
    return result;
  });

  // Update consent
  fastify.put("/consents/:id/update", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: consentRecordSchema.updateConsentSchema
  }, async (request, reply) => {
    const result = await updateConsent(request, reply);
    
    try {
      await redis.del(`consents:user:${request.user._id}`);
    } catch (err) {
      request.log.warn({ err }, "Redis DEL failed during consent update");
    }
    
    return result;
  });
}
