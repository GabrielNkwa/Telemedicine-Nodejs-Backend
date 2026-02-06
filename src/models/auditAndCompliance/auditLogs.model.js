import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const auditLogSchema = new mongoose.Schema({
    audit_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        default: null,
        index: true
    },

    action_type: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    entity_type: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    entity_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
    },

    action_details: {
        type: Object, // JSON object describing changes
        required: true
    },

    ip_address: {
        type: String,
        maxlength: 45,
        required: true,
        index: true
    },

    user_agent: {
        type: String,
        default: null
    },

    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    },

    success: {
        type: Boolean,
        default: true
    },

    failure_reason: {
        type: String,
        default: null
    }

}, { timestamps: false }); // explicit timestamp field

// Indexes
auditLogSchema.index({ user_id: 1 });
auditLogSchema.index({ action_type: 1 });
auditLogSchema.index({ entity_type: 1 });
auditLogSchema.index({ entity_id: 1 });
auditLogSchema.index({ timestamp: 1 });
auditLogSchema.index({ ip_address: 1 });

// Composite indexes
auditLogSchema.index({ user_id: 1, timestamp: 1 });
auditLogSchema.index({ entity_type: 1, entity_id: 1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
