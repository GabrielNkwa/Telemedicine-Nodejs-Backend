import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const prescriptionSchema = new mongoose.Schema({
    prescription_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    consultation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Consultation", // foreign key reference to Consultation model
        default: null,
        index: true
    },

    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PatientProfile", // foreign key reference to PatientProfile model
        required: true,
        index: true
    },

    prescriber_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DoctorProfile", // foreign key reference to DoctorProfile model
        required: true,
        index: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null
    },

    prescription_date: {
        type: Date,
        required: true
    },

    prescription_number: {
        type: String,
        maxlength: 50,
        unique: true,
        required: true
    },

    status: {
        type: String,
        enum: [
            "pending",
            "sent_to_pharmacy",
            "dispensed",
            "partially_dispensed",
            "cancelled",
            "expired"
        ],
        required: true,
        index: true
    },

    pharmacy_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null,
        index: true
    },

    pharmacist_verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PharmacistProfile",
        default: null
    },

    pharmacist_verified_at: {
        type: Date,
        default: null
    },

    notes_for_pharmacist: {
        type: String,
        default: null
    },

    patient_instructions: {
        type: String,
        default: null
    },

    refills_allowed: {
        type: Number,
        default: 0
    },

    expires_at: {
        type: Date,
        required: true,
        index: true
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
prescriptionSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
prescriptionSchema.index({ prescription_number: 1 }, { unique: true });
prescriptionSchema.index({ consultation_id: 1 });
prescriptionSchema.index({ patient_id: 1 });
prescriptionSchema.index({ prescriber_id: 1 });
prescriptionSchema.index({ pharmacy_id: 1 });
prescriptionSchema.index({ status: 1 });
prescriptionSchema.index({ expires_at: 1 });

const Prescription = mongoose.model("Prescription", prescriptionSchema);

export default Prescription;
