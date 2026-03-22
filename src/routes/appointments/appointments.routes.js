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
            await redis.del(`appointments:${request.user._id}`)
            await redis.del(`appointments:all:${request.user._id}`);
            return createAppointment(request, reply);
        }
    );

    fastify.get("/appointments/all", {
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.getAllAppointmentsSchema
        },
        async (request, reply) => {
            const cacheKey = `appointments:all:${request.user._id}`

            // Try cache first
            const cachedAppointments = await redis.get(cacheKey);
            if (cachedAppointments) {
                console.log("============================ CACHED APPOINTMENTS ==============================");
                console.log(JSON.parse(cachedAppointments));
                return reply.code(200).send(JSON.parse(cachedAppointments));
            }

            // otherwise fetch from DB
            const appointments = await getAllUserAppointments(request, reply);
            if (!appointments) return;
            //Cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(appointments), "EX", 3600);
            console.log("============================ DB APPOINTMENTS ==============================");
            console.log(appointments);
        
            return appointments;
        }
    )

    fastify.get("/appointments/:id", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.getAppointmentSchema 
        },
        async (request, reply) => {
             const cacheKey = `appointments:${request.user._id}:${request.params.id}`

            // Try cache first
            const cachedAppointment = await redis.get(cacheKey);
            if (cachedAppointment) {
                console.log("============================ CACHED APPOINTMENT ==============================");
                console.log(JSON.parse(cachedAppointment));
                return reply.code(200).send(JSON.parse(cachedAppointment));
            }

            // otherwise fetch from DB
            const appointment = await getAppointment(request, reply);
            if (!appointment) return;
            //Cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(appointment), "EX", 3600);
            console.log("============================ DB APPOINTMENT ==============================");
            console.log(appointment);
        
            return appointment;
        }
    );

    fastify.patch("/appointments/:appointment_id/update", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.updateAppointmentSchema 
        },
        async (request, reply) => {
            await redis.del(`appointments:all:${request.user._id}`);
            await redis.del(`appointments:${request.user._id}:${request.params.appointment_id}`);
            return updateAppointment(request, reply);
        }
    );

    fastify.delete("/appointments/:id/delete", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: appointmentSchema.deleteAppointmentSchema
        },
        async (request, reply) => {
            await redis.del(`appointments:all:${request.user._id}`);
            await redis.del(`appointments:${request.user._id}:${request.params.id}`);
            return deleteAppointment(request, reply);
        }
    );
}
