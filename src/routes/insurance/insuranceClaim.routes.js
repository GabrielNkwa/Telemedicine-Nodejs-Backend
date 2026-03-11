// routes/insuranceClaimRoutes.js
import * as insuranceClaimController from "../../controllers/insurance/insuranceClaim.controller.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import isOrgAdminOrSuperAdmin from "../../middleware/isAdmin.middleware.js"

export default async function insuranceClaimRoutes(fastify, options) {
    const redis = options.redis;

    fastify.post("/insurance/claims/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: {
            body: {
                type: "object",
                required: [
                "claim_number",
                "patient_insurance_id",
                "patient_id",
                "provider_id",
                "insurance_provider_id",
                "service_date",
                "diagnosis_codes",
                "procedure_codes",
                "billed_amount"
                ],
                properties: {
                    claim_number: { type: "string", maxLength: 50 },
                    patient_insurance_id: { type: "string" },
                    patient_id: { type: "string" },
                    provider_id: { type: "string" },
                    insurance_provider_id: { type: "string" },
                    organization_id: { type: "string" },
                    appointment_id: { type: "string" },
                    service_date: { type: "string", format: "date-time" },
                    diagnosis_codes: { type: "array", items: { type: "string" } },
                    procedure_codes: { type: "array", items: { type: "string" } },
                    billed_amount: { type: "number" }
                }
            }
        },
    }, insuranceClaimController.createClaim);

    fastify.get("/insurance/claims/:patient_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: {
            params: {
                type: "object",
                properties: { patient_id: { type: "string" } },
                required: ["patient_id"]
            }
        },
    }, insuranceClaimController.getPatientClaims);

    fastify.get("/insurance/claims/:id/one", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: {
            params: {
                type: "object",
                properties: { id: { type: "string" } },
                required: ["id"]
            }
        },
    }, insuranceClaimController.getClaimById);

    fastify.patch("/insurance/claims/:id/status", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: {
            body: {
                type: "object",
                required: ["claim_status"],
                properties: {
                    claim_status: {
                        type: "string",
                        enum: [
                        "submitted",
                        "pending",
                        "approved",
                        "partially_approved",
                        "denied",
                        "appealed"
                        ]
                    },
                    denial_reason: { type: "string" },
                    appeal_date: { type: "string", format: "date-time" },
                    appeal_outcome: { type: "string" }
                }
            }
        },
    }, insuranceClaimController.updateClaimStatus);
}
