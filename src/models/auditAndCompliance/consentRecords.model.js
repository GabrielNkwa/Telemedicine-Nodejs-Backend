import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const consentRecordSchema = new mongoose.Schema({
    consent_id: {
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

    consent_type: {
        type: String,
        enum: ["treatment", "telehealth", "data_sharing", "research", "marketing", "recording"],
        required: true,
        index: true
    },

    consent_text: {
        type: String,
        required: true
    },

    consent_version: {
        type: String,
        maxlength: 50,
        required: true
    },

    granted: {
        type: Boolean,
        required: true,
        index: true
    },

    granted_at: {
        type: Date,
        default: null
    },

    revoked_at: {
        type: Date,
        default: null
    },

    expires_at: {
        type: Date,
        default: null,
        index: true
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

    ip_address: {
        type: String,
        maxlength: 45,
        required: true
    },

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
consentRecordSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
consentRecordSchema.index({ patient_id: 1 });
consentRecordSchema.index({ consent_type: 1 });
consentRecordSchema.index({ granted: 1 });
consentRecordSchema.index({ expires_at: 1 });

// Composite index
consentRecordSchema.index({ patient_id: 1, consent_type: 1 });

const ConsentRecord = mongoose.model("ConsentRecord", consentRecordSchema);

export default ConsentRecord;
