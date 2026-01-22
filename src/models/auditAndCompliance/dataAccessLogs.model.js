import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const dataAccessLogSchema = new mongoose.Schema({
    access_log_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PatientProfile", // foreign key reference to PatientProfile model
        required: true,
        index: true
    },

    accessed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    access_type: {
        type: String,
        enum: ["view", "edit", "download", "print", "share"],
        required: true,
        index: true
    },

    data_type: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    record_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    access_reason: {
        type: String,
        default: null
    },

    access_timestamp: {
        type: Date,
        default: Date.now,
        index: true
    },

    ip_address: {
        type: String,
        maxlength: 45,
        required: true
    },

    session_id: {
        type: String,
        maxlength: 100,
        required: true
    }

}, { timestamps: false }); // explicit access_timestamp field

// Indexes
dataAccessLogSchema.index({ patient_id: 1 });
dataAccessLogSchema.index({ accessed_by: 1 });
dataAccessLogSchema.index({ access_type: 1 });
dataAccessLogSchema.index({ access_timestamp: 1 });
dataAccessLogSchema.index({ data_type: 1 });

// Composite indexes
dataAccessLogSchema.index({ patient_id: 1, access_timestamp: 1 });
dataAccessLogSchema.index({ accessed_by: 1, access_timestamp: 1 });

const DataAccessLog = mongoose.model("DataAccessLog", dataAccessLogSchema);

export default DataAccessLog;
