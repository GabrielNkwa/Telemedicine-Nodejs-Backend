import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const appointmentSchema = new mongoose.Schema({
    appointment_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    scheduler_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to PatientProfile model
        required: true,
        index: true
    },

    provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    provider_type: {
        type: String,
        enum: ["doctor", "nurse", "pharmacist", "counselor", "social_worker"],
        required: true
    },

    // organization_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "Organization",
    //     default: null,
    //     index: true
    // },

    appointment_type: {
        type: String,
        enum: ["video", "audio", "chat", "in_person"],
        required: true,
        index: true
    },

    consultation_reason: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["scheduled", "confirmed", "in_progress", "completed", "cancelled", "no_show"],
        required: true,
        index: true
    },

    scheduled_start_time: {
        type: Date,
        required: true,
        index: true
    },

    scheduled_end_time: {
        type: Date,
        required: true
    },

    preffered_start_time: {
        type: Date,
        default: null,
        index: true
    },

    preffered_end_time: {
        type: Date,
        default: null,
    },

    actual_start_time: {
        type: Date,
        default: null
    },

    actual_end_time: {
        type: Date,
        default: null
    },

    meeting_link: {
        type: String,
        default: null
    },

    meeting_room_id: {
        type: String,
        maxlength: 100,
        default: null
    },

    location_address: {
        type: String,
        default: null
    },

    // appointment_notes: {
    //     type: String,
    //     default: null
    // },

    cancellation_reason: {
        type: String,
        default: null
    },

    // cancelled_by: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "User",
    //     default: null
    // },

    cancelled_at: {
        type: Date,
        default: null
    },

    reminder_sent: {
        type: Boolean,
        default: false
    },

    // follow_up_required: {
    //     type: Boolean,
    //     default: false
    // },

    // follow_up_date: {
    //     type: Date,
    //     default: null
    // },

    created_at: {
        type: Date,
        default: Date.now
    },

    updated_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
appointmentSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;
