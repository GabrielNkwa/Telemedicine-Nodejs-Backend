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

    access_method: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    accessed_url: {
        type: String,
        required: true,
        index: true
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

    success: {
        type: Boolean,
        default: true
    },

    failure_reason: {
        type: String,
        default: null
    },

    action: {
        type: String,
        default: null
    },

    // entity_type: {
    //     type: String,
    //     maxlength: 100,
    //     required: true,
    //     index: true
    // },

    // entity_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     required: true,
    //     index: true
    // },

    // action_details: {
    //     type: Object, // JSON object describing changes
    //     required: true
    // },

    
    // timestamp: {
    //     type: Date,
    //     default: Date.now,
    //     index: true
    // },

}, { timestamps: true }); // explicit timestamp field

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
