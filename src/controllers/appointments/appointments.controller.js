import Appointment from "../../models/appointments/appointments.model.js";
import { isValidObjectId } from "mongoose";

// Create appointment
export async function createAppointment(request, reply) {
  try {
    const { provider_id, provider_type, appointment_type, consultation_reason, scheduled_start_time, scheduled_end_time } = request.body;
    const scheduler_id = request.user._id;

    if (!scheduler_id || !provider_id || !provider_type || !appointment_type || !consultation_reason || !scheduled_start_time || !scheduled_end_time) {
      return reply.code(400).send({ error: "Missing required fields" });
    }

    const appointment = new Appointment({
      scheduler_id,
      provider_id,
      provider_type,
      appointment_type,
      consultation_reason,
      scheduled_start_time,
      scheduled_end_time,
      status: "scheduled"
    });

    await appointment.save();
    return reply.code(201).send(appointment);
  } catch (err) {
    reply.code(500).send({ error: "Server error" });
  }
}

// Get all appointments for a user (either as patient or provider)
export async function getAllUserAppointments(request, reply) {
  const userId = request.user._id;

  try {
    const appointments = await Appointment.find({
      $or: [
        { scheduler_id: userId },   // user who booked the appointment or
        { provider_id: userId }   // user who is the provider
      ]
    })
    .populate("scheduler_id")
    .populate("provider_id")
    // .populate("organization_id");

    if (!appointments || appointments.length === 0) {
      return reply.code(404).send({ error: "No appointments found" });
    }

    return appointments;
  } catch (err) {
    reply.code(500).send({ error: "Server error" });
  }
}

// Get appointment
export async function getAppointment(request, reply) {
  try {
    const { id } = request.params;

    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: "Invalid appointment id" });
    }

    const appointment = await Appointment.findById(id)
      .populate("scheduler_id")
      .populate("provider_id")
    //   .populate("organization_id");

    if (!appointment) return reply.code(404).send({ error: "Appointment not found" });

    return appointment;
  } catch (err) {
    reply.code(500).send({ error: "Server error" });
  }
}

// Update appointment with role-based restrictions
export async function updateAppointment(request, reply) {
  const userId = request.user._id;
  const { id } = request.params;
  const updateData = request.body;

  try {
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: "Invalid appointment id" });
    }
    
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return reply.code(404).send({ error: "Appointment not found" });
    }

    // Determine role
    let allowedFields = [];

    if (appointment.scheduler_id.toString() === userId.toString()) {
      // Scheduler allowed fields
      allowedFields = ["consultation_reason", "appointment_type", "scheduled_start_time", "scheduled_end_time"];
    } else if (appointment.provider_id.toString() === userId.toString()) {
      // Provider allowed fields
      allowedFields = ["status", "cancellation_reason", "location_address", "preferred_start_time", "preferred_end_time"];
    } else {
      return reply.code(403).send({ error: "Forbidden: You cannot update this appointment" });
    }

    // Filter updateData to only allowed fields
    const filteredUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        filteredUpdate[field] = updateData[field];
      }
    }

    // Always update timestamp
    filteredUpdate.updated_at = Date.now();

    const updatedAppointment = await Appointment.findOneAndUpdate(
      { _id: id },
      filteredUpdate,
      { new: true }
    );

    return reply.send(updatedAppointment);
  } catch (err) {
    reply.code(500).send({ error: "Server error" });
  }
}

// Delete appointment
export async function deleteAppointment(request, reply) {
  try {
    const userId = request.user._id;
    const { id } = request.params;

    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: "Invalid appointment id" });
    }

    const appointment = await Appointment.findOneAndDelete({ _id: id, scheduler_id: userId });
    if (!appointment) return reply.code(404).send({ error: "Appointment not found" });

    return reply.send({ message: "Appointment deleted successfully" });
  } catch (err) {
    reply.code(500).send({ error: "Server error" });
  }
}
