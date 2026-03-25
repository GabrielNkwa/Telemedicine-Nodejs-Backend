
export const AppointmentSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        scheduler_id: { type: "string" },
        provider_id: { type: "string" },
        provider_type: { type: "string" },
        appointment_type: { type: "string" },
        consultation_reason: { type: "string" },
        scheduled_start_time: { type: "string", format: "date-time" },
        scheduled_end_time: { type: "string", format: "date-time" },
        status: { type: "string" },
        cancellation_reason: { type: "string" },
        location_address: { type: "string" },
        preferred_start_time: { type: "string", format: "date-time" },
        preferred_end_time: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

export const createAppointmentSchema = {
    description: "Create a new appointment",
    tags: ["Appointments"],
    body: {
        type: "object",
        additionalProperties: false,
        required: [
        "provider_id",
        "provider_type",
        "appointment_type",
        "consultation_reason",
        "scheduled_start_time",
        "scheduled_end_time"
        ],
        properties: {
        provider_id: { type: "string" },
        provider_type: { type: "string" },
        appointment_type: { type: "string" },
        consultation_reason: { type: "string" },
        scheduled_start_time: { type: "string", format: "date-time" },
        scheduled_end_time: { type: "string", format: "date-time" }
        }
    },
    response: {
        201: AppointmentSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const getAllAppointmentsSchema = {
    description: "Get all appointments for a user",
    tags: ["Appointments"],
    response: {
        200: {
        type: "array",
        items: AppointmentSchema
        },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const getAppointmentSchema = {
    description: "Get a specific appointment by ID",
    tags: ["Appointments"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    response: {
        200: AppointmentSchema,
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const updateAppointmentSchema = {
    description: "Update an appointment with role-based restrictions",
    tags: ["Appointments"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
        consultation_reason: { type: "string" },
        appointment_type: { type: "string" },
        scheduled_start_time: { type: "string", format: "date-time" },
        scheduled_end_time: { type: "string", format: "date-time" },
        status: { type: "string" },
        cancellation_reason: { type: "string" },
        location_address: { type: "string" },
        preferred_start_time: { type: "string", format: "date-time" },
        preferred_end_time: { type: "string", format: "date-time" }
        }
    },
    response: {
        200: AppointmentSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const deleteAppointmentSchema = {
    description: "Delete an appointment",
    tags: ["Appointments"],
    params: {
        type: "object",
        properties: { id: { type: "string" } }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
