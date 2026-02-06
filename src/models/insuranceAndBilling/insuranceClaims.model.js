import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const insuranceClaimSchema = new mongoose.Schema({
    claim_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    claim_number: {
        type: String,
        maxlength: 50,
        unique: true,
        required: true,
        index: true
    },

    patient_insurance_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PatientInsurance", // foreign key reference to PatientInsurance model
        required: true,
        index: true
    },

    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PatientProfile", // foreign key reference to PatientProfile model
        required: true,
        index: true
    },

    provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to Provider (User model)
        required: true,
        index: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null
    },

    consultation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Consultation",
        default: null
    },

    service_date: {
        type: Date,
        required: true,
        index: true
    },

    diagnosis_codes: {
        type: [String], // ICD-10 codes array
        required: true
    },

    procedure_codes: {
        type: [String], // CPT codes array
        required: true
    },

    billed_amount: {
        type: Number,
        required: true
    },

    allowed_amount: {
        type: Number,
        default: null
    },

    insurance_paid_amount: {
        type: Number,
        default: null
    },

    patient_responsibility: {
        type: Number,
        default: null
    },

    claim_status: {
        type: String,
        enum: ["submitted", "pending", "approved", "partially_approved", "denied", "appealed"],
        default: "submitted",
        index: true
    },

    submission_date: {
        type: Date,
        default: Date.now,
        index: true
    },

    processed_date: {
        type: Date,
        default: null
    },

    denial_reason: {
        type: String,
        default: null
    },

    appeal_date: {
        type: Date,
        default: null
    },

    appeal_outcome: {
        type: String,
        default: null
    },

    payment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Payment",
        default: null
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
insuranceClaimSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
insuranceClaimSchema.index({ claim_number: 1 }, { unique: true });
insuranceClaimSchema.index({ patient_insurance_id: 1 });
insuranceClaimSchema.index({ patient_id: 1 });
insuranceClaimSchema.index({ provider_id: 1 });
insuranceClaimSchema.index({ claim_status: 1 });
insuranceClaimSchema.index({ service_date: 1 });
insuranceClaimSchema.index({ submission_date: 1 });

const InsuranceClaim = mongoose.model("InsuranceClaim", insuranceClaimSchema);

export default InsuranceClaim;
