import * as PatientInsController from "../../controllers/insurance/patientIns.controller.js"
import * as patientInsSchema from "../../schemas/insurance/patientIns.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import { isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import parseImageUpload from "../../middleware/imageUpload.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"

async function patientInsuranceRoutes(fastify, options) {
    const redis = options.redis;

    // CREATE (Patients only)
    fastify.post("/insurance/patient/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: patientInsSchema.createInsuranceSchema
    }, async (request, reply) => {
        const result = await PatientInsController.createInsurance(request, reply);
        
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`insurance:${request.user._id}:patient`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during patient insurance creation");
            }
        }
    
        return result;
    })

    // UPDATE (Patients + Admins, role-aware fields)
    fastify.put("/insurance/:id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: patientInsSchema.updateInsuranceSchema
    }, async (request, reply) => {
        const result = await PatientInsController.updateInsurance(request, reply);
        
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`insurance:${request.user._id}:patient`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during patient insurance update");
            }
        }
        
        return result;
    });

    // VIEW Patient Insurance (cache enabled)
    fastify.get("/insurance/patient/:patient_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: patientInsSchema.getPatientInsuranceSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:${request.params.patient_id}:patient`;

        let cachedPatientInsurance;
        try {
            cachedPatientInsurance = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedPatientInsurance) {
            request.log.debug({ cacheKey }, "Cache hit for patient insurance");
            return reply.code(200).send(JSON.parse(cachedPatientInsurance));
        }

        const insurance = await PatientInsController.getPatientInsurance(request, reply);
        if (reply.sent || !insurance) return;

        try {
            await redis.set(cacheKey, JSON.stringify(insurance), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return insurance;
    });

    // DELETE (Admin only)
    fastify.delete("/insurance/:id/delete/:patient_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkAdminRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: patientInsSchema.deleteInsuranceSchema
    }, async (request, reply) => {
        const result = await PatientInsController.deleteInsurance(request, reply);
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await redis.del(`insurance:${request.params.patient_id}:patient`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during patient insurance deletion");
            }
        }
        return result;
    });
}

export default patientInsuranceRoutes;

