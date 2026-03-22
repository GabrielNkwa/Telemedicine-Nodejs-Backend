// routes/insuranceClaimRoutes.js
import * as insuranceClaimController from "../../controllers/insurance/insuranceClaim.controller.js"
import * as insuranceClaimSchema from "../../schemas/insurance/insuranceClaim.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import isOrgAdminOrSuperAdmin from "../../middleware/isAdmin.middleware.js";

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
            await redis.del(`insurance:claims:${request.body.patient_id}`);
        }
        return result;
    });

    // LIST Claims by Patient (cache enabled)
    fastify.get("/insurance/claims/:patient_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: insuranceClaimSchema.getPatientClaimsSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:claims:${request.params.patient_id}`;
        const cachedClaims = await redis.get(cacheKey);

        if (cachedClaims) {
            console.log("=========== CACHED patient claims ===========");
            return reply.code(200).send(JSON.parse(cachedClaims));
        }

        const claims = await insuranceClaimController.getPatientClaims(request, reply);
        if (reply.sent || !claims) return;

        await redis.set(cacheKey, JSON.stringify(claims), "EX", 3600);
        console.log("=========== DB patient claims ===========");
        return claims;
    });

    // GET Claim by ID (cache enabled)
    fastify.get("/insurance/claims/:id/one", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: insuranceClaimSchema.getClaimByIdSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:claim:${request.params.id}`;
        const cachedClaim = await redis.get(cacheKey);

        if (cachedClaim) {
            console.log("=========== CACHED claim by ID ===========");
            return reply.code(200).send(JSON.parse(cachedClaim));
        }

        const claim = await insuranceClaimController.getClaimById(request, reply);
        if (reply.sent || !claim) return;

        await redis.set(cacheKey, JSON.stringify(claim), "EX", 3600);
        console.log("=========== DB claim by ID ===========");
        return claim;
    });

    // UPDATE Claim Status (Admin only)
    fastify.patch("/insurance/claims/:id/status", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: insuranceClaimSchema.updateClaimStatusSchema
    }, async (request, reply) => {
        const result = await insuranceClaimController.updateClaimStatus(request, reply);
        // Invalidate cache after update
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            await redis.del(`insurance:claim:${request.params.id}`);
            if (result?.patient_id) {
                await redis.del(`insurance:claims:${result.patient_id}`);
            }
        }
        return result;
    });
}
