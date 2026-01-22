import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const notificationSchema = new mongoose.Schema({
    notification_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    notification_type: {
        type: String,
        enum: [
            "appointment_reminder",
            "message",
            "prescription_ready",
            "lab_result",
            "payment_due",
            "system_announcement",
            "health_alert"
        ],
        required: true,
        index: true
    },

    title: {
        type: String,
        maxlength: 255,
        required: true
    },

    content: {
        type: String,
        required: true
    },

    action_url: {
        type: String,
        default: null
    },

    related_entity_id: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },

    related_entity_type: {
        type: String,
        maxlength: 50,
        default: null
    },

    is_read: {
        type: Boolean,
        default: false,
        index: true
    },

    read_at: {
        type: Date,
        default: null
    },

    is_pushed: {
        type: Boolean,
        default: false
    },

    pushed_at: {
        type: Date,
        default: null
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high", "urgent"],
        default: "medium",
        index: true
    },

    expires_at: {
        type: Date,
        default: null
    },

    created_at: {
        type: Date,
        default: Date.now,
        index: true
    }

}, { timestamps: false }); // explicit created_at field

// Indexes
notificationSchema.index({ user_id: 1 });
notificationSchema.index({ notification_type: 1 });
notificationSchema.index({ is_read: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ created_at: 1 });

// Composite index
notificationSchema.index({ user_id: 1, is_read: 1 });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
