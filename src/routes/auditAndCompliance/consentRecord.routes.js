import { checkActiveRole, checkPatientRole } from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import {
  createConsentRecord,
  getPatientConsents,
  revokeConsent,
  updateConsent
} from "../../controllers/auditAndCompliance/consentRecord.controller.js";

export default async function consentRecordsRoutes(fastify, options) {
  const redis = options.redis;

  // Create consent
  fastify.post("/consents/create", {
    preHandler: [fastify.authenticate, checkPatientRole],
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
    await redis.del(`consents:patient:${request.user._id}`);
    return createConsentRecord(request, reply);
  });

  // Get patient consents
  fastify.get("/consents/patient/:patientId", {
    preHandler: [fastify.authenticate, checkPatientRole],
    schema: {
      params: {
        type: "object",
        properties: {
          patientId: { type: "string" }
        }
      }
    }
  }, async (request, reply) => {
    const cacheKey = `consents:patient:${request.params.patientId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return reply.code(200).send(JSON.parse(cached));
    }
    const consents = await getPatientConsents(request, reply);
    if (consents) {
      await redis.set(cacheKey, JSON.stringify(consents), "EX", 3600);
    }
    return consents;
  });

  // Revoke consent
  fastify.patch("/consents/:consentId/revoke", {
    preHandler: [fastify.authenticate, checkPatientRole],
    schema: {
      params: {
        type: "object",
        properties: {
          consentId: { type: "string" }
        }
      }
    }
  }, async (request, reply) => {
    await redis.del(`consents:patient:${request.user._id}`);
    return revokeConsent(request, reply);
  });

  // Update consent
  fastify.put("/consents/:consentId/update", {
    preHandler: [fastify.authenticate, checkPatientRole],
    schema: {
      params: {
        type: "object",
        properties: {
          consentId: { type: "string" }
        }
      }
    }
  }, async (request, reply) => {
    await redis.del(`consents:patient:${request.user._id}`);
    return updateConsent(request, reply);
  });
}
