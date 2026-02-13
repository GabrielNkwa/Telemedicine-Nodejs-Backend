import {
  createAppointment,
  getAppointment,
  updateAppointment,
  deleteAppointment,
  getAllUserAppointments
} from "../../controllers/appointments/appointments.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";


export default async function appointmentRoutes(fastify, option) {

    fastify.post("/appointments/create", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole] 
        },
        createAppointment
    );

    fastify.get("appointments/all", {
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole ]
        },
        getAllUserAppointments
    )

    fastify.get("/appointments/:id", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole ] 
        },
        getAppointment
    );

    fastify.patch("/appointments/:id/update", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole ] 
        },
        updateAppointment
    );

    fastify.delete("/appointments/:id/delete", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole ]
        },
        deleteAppointment
    );
}
