// routes/insuranceClaimRoutes.js
import * as insuranceClaimController from "../../controllers/insurance/insuranceClaim.controller.js"
import * as insuranceClaimSchema from "../../schemas/insurance/insuranceClaim.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import checkAdminRole, { isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js"

export default async function insuranceClaimRoutes(fastify, options) {
    const redis = options.redis;

    // CREATE Claim (Patients only)
    fastify.post("/insurance/claims/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: insuranceClaimSchema.createClaimSchema
    }, async (request, reply) => {
        const result = await insuranceClaimController.createClaim(request, reply);
        // Invalidate cache only on successful creation
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`insurance:claims:${request.body.patient_id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during claim creation");
            }
        }
        return result;
    });

    // LIST Claims by Patient (cache enabled)
    fastify.get("/insurance/patients/:patient_id/claims", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: insuranceClaimSchema.getPatientClaimsSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:claims:${request.params.patient_id}`;
        
        // try cache first
        let cachedClaims;
        try {
            cachedClaims = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedClaims) {
            request.log.debug({ cacheKey }, "Cache hit for patient claims");
            return reply.code(200).send(JSON.parse(cachedClaims));
        }

        // fetch from db
        const claims = await insuranceClaimController.getPatientClaims(request, reply);
        if (reply.sent || !claims) return;

        try {
            await redis.set(cacheKey, JSON.stringify(claims), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");
        
        return claims;
    });

    // UPDATE Claim Status (Admin only)
    fastify.patch("/insurance/claims/:id/status", {
        preHandler: [fastify.authenticate, checkAdminRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: insuranceClaimSchema.updateClaimStatusSchema
    }, async (request, reply) => {
        const result = await insuranceClaimController.updateClaimStatus(request, reply);
        // Invalidate cache after update
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`insurance:claim:${request.params.id}`);
                if (result?.patient_id) {
                    await redis.del(`insurance:claims:${result.patient_id}`);
                }
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during claim update");
            }
        }
        return result;
    });

    // GET Claim by ID (cache enabled)
    fastify.get("/insurance/claims/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: insuranceClaimSchema.getClaimByIdSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:claim:${request.params.id}`;
        
        // try cache first
        let cachedClaim;
        try {
            cachedClaim = await redis.get(cacheKey);
        } catch (error) {
            request.log.warn({ err: error, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedClaim) {
            request.log.debug({ cacheKey }, "Cache hit for patient claim");
            return reply.code(200).send(JSON.parse(cachedClaim));
        }

        // fetch from db
        const claim = await insuranceClaimController.getClaimById(request, reply);
        if (reply.sent || !claim) return;

        try {
            await redis.set(cacheKey, JSON.stringify(claim), "EX", 3600);
        } catch (error) {
            request.log.warn({ err: error, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");
        
        return claim;
    });
    
}
