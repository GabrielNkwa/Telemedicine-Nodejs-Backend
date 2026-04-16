// src/routes/doctors/doctor.routes.js
import * as doctorController from "../../controllers/doctors/doctor.controller.js";
import * as doctorSchema from "../../schemas/doctors/doctor.schema.js";

export default async function doctorRoutes(fastify, options) {
    const { authenticate } = fastify;

    fastify.post("/doctors/register", {
        schema: doctorSchema.registerDoctorSchema,
        handler: doctorController.registerDoctor,
    });

    // Add other doctor-related routes here (e.g., get doctor profile, update doctor profile)
}
