import { checkPatientRole, checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import { 
    createAccessLog, 
    getPatientProfile, 
    getUserLogs, 
    editPatientProfile,
    updateAccessLog 
} from "../../controllers/auditAndCompliance/dataAccessLogs.controller.js";

async function dataAccessLogRoutes(fastify, options) {
    // Create log entry
    fastify.post("/access-logs/create", {
        preHandler: [fastify.authenticate, checkPatientRole],
        schema: {
            body: {
                type: "object",
                required: ["allowed_user_id", "access_type"],
                properties: {
                    patient_id: { type: "string" },
                    allowed_user_id: { type: "string" },
                    access_type: { type: "string", enum: ["view", "edit", "download", "print", "share"] },
                    access_reason: { type: "string" }
                }
            }
        }
    }, async (request, reply) => {
        // Controllers now capture request.ip and request.session?.id
        return createAccessLog(request, reply);
    });

    // Update log entry
    fastify.put("/access-logs/update", {
        preHandler: [fastify.authenticate, checkPatientRole],
        schema: {
            body: {
                type: "object",
                required: ["patient_id", "access_type"],
                properties: {
                    patient_id: { type: "string" },
                    access_type: { type: "string", enum: ["view", "edit", "download", "print", "share"] },
                    access_reason: { type: "string" }
                }
            }
        }
    }, async (request, reply) => {
        return updateAccessLog(request, reply);
    });

    // Edit patient profile
    fastify.put("/access-logs/patient/:patientId", {
        preHandler: [fastify.authenticate, checkActiveRole],
        schema: {
            params: {
                type: "object",
                properties: {
                    patientId: { type: "string" }
                }
            },
            body: {
                type: "object",
                properties: {
                    height_cm: { type: "number" },
                    weight_kg: { type: "number" },
                    preferred_pharmacy_id: { type: "string" },
                    allergies: { type: "array", items: { type: "string" } },
                    chronic_conditions: { type: "array", items: { type: "string" } },
                    current_medications: { type: "array", items: { type: "string" } },
                    medical_history_summary: { type: "string" },
                    family_medical_history: { type: "array", items: { type: "string" } },
                    access_reason: { type: "string" }
                }
            }
        }
    }, async (request, reply) => {
        return editPatientProfile(request, reply);
    });

    // Get logs for a patient
    fastify.get("/access-logs/patient/:patientId", {
        preHandler: [fastify.authenticate, checkActiveRole],
        schema: {
            params: {
                type: "object",
                properties: {
                    patientId: { type: "string" }
                }
            }
        }
    }, async (request, reply) => {
        return getPatientProfile(request, reply);
    });

    // Get logs for a user (admin only)
    fastify.get("/access-logs/user/:userId", {
        preHandler: [fastify.authenticate, checkPatientRole],
    }, async (request, reply) => {
        return getUserLogs(request, reply);
    });
}

export default dataAccessLogRoutes;
