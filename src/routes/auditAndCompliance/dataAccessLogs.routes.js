import { checkPatientRole, checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"
import { 
    createAccessLog, 
    getPatientProfile, 
    getUserLogs, 
    editPatientProfile,
    updateAccessLog,
    getUserSpecificLogs
} from "../../controllers/auditAndCompliance/dataAccessLogs.controller.js";

async function dataAccessLogRoutes(fastify, options) {
    const redis = options.redis;

    // Create log entry
    fastify.post("/access-logs/create/:patient_id", {
        preHandler: [fastify.authenticate, checkPatientRole],
        schema: {
            body: {
                type: "object",
                required: ["allowed_user_id", "access_type"],
                properties: {
                    allowed_user_id: { type: "string" },
                    access_type: { type: "string", enum: ["view", "edit", "download", "print", "share"] },
                    access_reason: { type: "string" }
                }
            }
        }
    }, async (request, reply) => {
        // Invalidate patient/user cache
        await redis.del(`accessLogs:patient:${request.user._id}`);
        await redis.del(`accessLogs:user:${request.user._id}`);
        await redis.del(`accessLogs:admin:${request.params.patient_id}`)
        return createAccessLog(request, reply);
    });

    // Update log entry
    fastify.put("/access-logs/update/:patient_id", {
        preHandler: [fastify.authenticate, checkPatientRole],
        schema: {
            body: {
                type: "object",
                required: ["access_log_id", "patient_id", "access_type"],
                properties: {
                    access_log_id: { type: "string" },
                    patient_id: { type: "string" },
                    access_type: { type: "string", enum: ["view", "edit", "download", "print", "share"] },
                    access_reason: { type: "string" }
                }
            }
        }
    }, async (request, reply) => {
        await redis.del(`accessLogs:patient:${request.body.patient_id}`);
        await redis.del(`accessLogs:user:${request.user._id}`);
        await redis.del(`accessLogs:admin:${request.params.patient_id}`)
        return updateAccessLog(request, reply);
    });

    // Edit patient profile
    fastify.put("/access-logs/patient/:patientId/profile", {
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
        await redis.del(`accessLogs:patient:${request.params.patientId}`);
        await redis.del(`accessLogs:admin:${request.params.patientId}`)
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
        const cacheKey = `accessLogs:patient:${request.params.patientId}`;
        const cachedLogs = await redis.get(cacheKey);
        if (cachedLogs) {
            console.log("========= cached getPatientProfile =======");
            console.log(cachedLogs);
            return reply.code(200).send(JSON.parse(cachedLogs));
        }
        const logs = await getPatientProfile(request, reply);
        if (logs) {
            console.log("========= db getPatientProfile =======");
            console.log(logs);
            await redis.set(cacheKey, JSON.stringify(logs), "EX", 3600);
        }
        return logs;
    });

    // Get logs for a user 
    fastify.get("/access-logs/user/:userId", {
        preHandler: [fastify.authenticate, checkPatientRole],
    }, async (request, reply) => {
        const cacheKey = `accessLogs:user:${request.params.userId}`;
        const cachedLogs = await redis.get(cacheKey);
        if (cachedLogs) {
            console.log("========= cached getUserLogs =======");
            console.log(cachedLogs);
            return reply.code(200).send(JSON.parse(cachedLogs));
        }
        const logs = await getUserLogs(request, reply);
        if (logs) {
            console.log("========= db getUserLogs =======");
            console.log(logs);
            await redis.set(cacheKey, JSON.stringify(logs), "EX", 3600);
        }
        return logs;
    });

    // Admin: Get logs for a specific patient/user
    fastify.get("/access-logs/admin/:patient_id/user", {
        preHandler: [fastify.authenticate, checkAdminRole],
    }, async (request, reply) => {
        const cacheKey = `accessLogs:admin:${request.params.patient_id}`;
        const cachedLogs = await redis.get(cacheKey);
        if (cachedLogs) {
            console.log("========= cached getUserSpecificLogs =======");
            console.log(cachedLogs);
            return reply.code(200).send(JSON.parse(cachedLogs));
        }
        const logs = await getUserSpecificLogs(request, reply);
        if (logs) {
            console.log("========= db getUserSpecificLogs =======");
            console.log(logs);
            await redis.set(cacheKey, JSON.stringify(logs), "EX", 3600);
        }
        return logs;
    });
}

export default dataAccessLogRoutes;
