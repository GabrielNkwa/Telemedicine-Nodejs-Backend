import * as PatientInsController from "../../controllers/insurance/patientIns.controller.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import { isOrgAdminOrSuperAdmin, superAdmin } from "../../middleware/isAdmin.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import parseImageUpload from "../../middleware/imageUpload.middleware.js";

async function patientInsuranceRoutes(fastify, options) {
    const redis = options.redis;
  
    // CREATE (Admin/Staff only)
    fastify.post("/insurance/patient/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: {
            body: {
                type: "object",
                required: [
                    "policy_holder_name",
                    "policy_number",
                    "policy_start_date",
                    "policy_holder_relationship",
                    "patient_id",
                    "insurance_provider_id"
                ],
                properties: {
                    policy_holder_name: { type: "string", maxLength: 255 },
                    policy_number: { type: "string", maxLength: 100 },
                    policy_start_date: { type: "string", format: "date-time" },
                    policy_holder_relationship: { type: "string", enum: ["self", "spouse", "parent", "child", "other"] },
                    patient_id: { type: "string" },
                    insurance_provider_id: { type: "string" },
                    group_number: { type: "string", maxLength: 100 },
                    is_primary: { type: "boolean" }
                }
            }
        }
    }, async (request, reply) => {
        await parseImageUpload(request);
        await redis.del(`insurance:${request.user._id}:patient`)
        return PatientInsController.createInsurance(request, reply)
    });

    // VIEW (Admin/Staff/Patient self)
    fastify.get("/insurance/patient/:patientId", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, async (request, reply) => {
        const cacheKey = `insurance:${request.params.patientId}:patient`
        // try cache first
        const cachedPatientInsurance = await redis.get(cacheKey)
        if (cachedPatientInsurance) {
            console.log("============================ CACHED Patient insurance ==============================");
            console.log(JSON.parse(cachedPatientInsurance));
            return reply.code(200).send(JSON.parse(cachedPatientInsurance));
        }

        // otherwise fetch from DB
        const insurance = await PatientInsController.getPatientInsurance(request, reply)
        if (reply.sent || !insurance) return;
        //cache for 1 hour
        await redis.set(cacheKey, JSON.stringify(insurance), "EX", 3600);
        console.log("============================ DB Patient insurance ==============================");
        console.log(insurance);

        return insurance;
    });

    // UPDATE (Admin/Staff only, restricted fields)
    fastify.put("/insurance/:id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: {
            body: {
                type: "object",
                properties: {
                    policy_holder_name: { type: "string", maxLength: 255 },
                    policy_holder_relationship: { type: "string", enum: ["self", "spouse", "parent", "child", "other"] },
                    policy_start_date: { type: "string", format: "date-time" },
                    policy_end_date: { type: "string", format: "date-time" },
                    is_primary: { type: "boolean" },
                    copay_amount: { type: "number" },
                    deductible_amount: { type: "number" },
                    deductible_met_amount: { type: "number" },
                    out_of_pocket_max: { type: "number" },
                    out_of_pocket_spent: { type: "number" },
                    coverage_details: { type: "object" },
                    is_verified: { type: "boolean" },
                    verified_at: { type: "string", format: "date-time" }
                },
                additionalProperties: false // 🚨 prevents updating sensitive fields like policy_number or card URLs
            }
        }
    }, async (request, reply) => {
        await parseImageUpload(request);
        await redis.del(`insurance:${request.user._id}:patient`)
        return PatientInsController.updateInsurance(request, reply)
    });

    // DELETE (Admin only)
    fastify.delete("/insurance/:id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger]
    }, async (request, reply) => {
        await redis.del(`insurance:${request.user._id}:patient`)
        return PatientInsController.deleteInsurance(request, reply)
    });
}

export default patientInsuranceRoutes;

