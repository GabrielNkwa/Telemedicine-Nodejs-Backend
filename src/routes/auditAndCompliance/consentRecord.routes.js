import { checkActiveRole, checkPatientRole } from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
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
    schema: {
      body: {
        type: "object",
        required: ["consent_type", "consent_text", "consent_version", "granted"],
        properties: {
          consent_type: { type: "string", enum: ["treatment", "telehealth", "data_sharing", "research", "marketing", "recording"] },
          consent_text: { type: "string" },
          consent_version: { type: "string" },
          granted: { type: "boolean" },
          expires_at: { type: "string", format: "date-time" },
          related_entity_id: { type: "string" },
          related_entity_type: { type: "string" }
        }
      }
    }
  }, async (request, reply) => {
    await redis.del(`consents:user:${request.user._id}`);
    return createConsentRecord(request, reply);
  });

  // Get patient consents
  fastify.get("/consents/user/:userId", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: {
      params: {
        type: "object",
        properties: {
          userId: { type: "string" }
        }
      }
    }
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
    schema: {
      params: {
        type: "object",
        properties: {
          consentId: { type: "string" }
        }
      }
    }
  }, async (request, reply) => {
    await redis.del(`consents:user:${request.user._id}`);
    return revokeConsent(request, reply);
  });

  // Update consent
  fastify.put("/consents/:consentId/update", {
    preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
    schema: {
      params: {
        type: "object",
        properties: {
          consentId: { type: "string" }
        }
      }
    }
  }, async (request, reply) => {
    await redis.del(`consents:user:${request.user._id}`);
    return updateConsent(request, reply);
  });
}
