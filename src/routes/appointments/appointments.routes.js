import {
  createAppointment,
  getAppointment,
  updateAppointment,
  deleteAppointment,
  getAllUserAppointments
} from "../../controllers/appointments/appointments.controller.js";
import * as appointmentSchema from "../../schemas/appointments/appointments.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function appointmentRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/appointments/create", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.createAppointmentSchema 
        }, 
        async (request, reply) => {
            const result = await createAppointment(request, reply);
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                try {
                    await redis.del(`appointments:${request.user._id}`)
                    await redis.del(`appointments:all:${request.user._id}`);
                } catch (err) {
                    request.log.warn({ err }, "Redis DEL failed during appointment create");
                }
            }
            return result;
        }
    );

    // LIST All Appointments (cache enabled)
    fastify.get("/appointments/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: appointmentSchema.getAllAppointmentsSchema
    }, async (request, reply) => {
        const cacheKey = `appointments:all:${request.user._id}`;

        let cachedAppointments;
        try {
            cachedAppointments = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedAppointments) {
            request.log.debug({ cacheKey }, "Cache hit for all appointments");
            return reply.code(200).send(JSON.parse(cachedAppointments));
        }

        const appointments = await getAllUserAppointments(request, reply);
        if (reply.sent || !appointments) return;

        try {
            await redis.set(cacheKey, JSON.stringify(appointments), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return appointments;
    });

    // GET Appointment by ID (cache enabled)
    fastify.get("/appointments/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: appointmentSchema.getAppointmentSchema
    }, async (request, reply) => {
        const cacheKey = `appointments:${request.user._id}:${request.params.id}`;

        let cachedAppointment;
        try {
            cachedAppointment = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedAppointment) {
            request.log.debug({ cacheKey }, "Cache hit for appointment");
            return reply.code(200).send(JSON.parse(cachedAppointment));
        }

        const appointment = await getAppointment(request, reply);
        if (reply.sent || !appointment) return;

        try {
            await redis.set(cacheKey, JSON.stringify(appointment), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return appointment;
    });

    fastify.put("/appointments/:id/update", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.updateAppointmentSchema 
        },
        async (request, reply) => {
            const result = await updateAppointment(request, reply);
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                try {
                    await redis.del(`appointments:all:${request.user._id}`);
                    await redis.del(`appointments:${request.user._id}:${request.params.id}`);
                } catch (err) {
                    request.log.warn({ err }, "Redis DEL failed during appointment update");
                }
            }  
            return result;
        }
    );

    fastify.delete("/appointments/:id/delete", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.deleteAppointmentSchema
        },
        async (request, reply) => {
            const result = await deleteAppointment(request, reply);
            
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                try {
                    await redis.del(`appointments:all:${request.user._id}`);
                    await redis.del(`appointments:${request.user._id}:${request.params.id}`);
                } catch (err) {
                    request.log.warn({ err }, "Redis DEL failed during appointment delete");
                }
            }
            
            return result;
        }
    );
}
