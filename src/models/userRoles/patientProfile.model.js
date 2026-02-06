import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const patientProfileSchema = new mongoose.Schema({
    patient_profile_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        unique: true,
        required: true
    },

    blood_group: {
        type: String,
        enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
        default: null
    },

    height_cm: {
        type: Number, // DECIMAL(5,2) equivalent
        default: null
    },

    weight_kg: {
        type: Number, // DECIMAL(5,2) equivalent
        default: null
    },

    emergency_contact_name: {
        type: String,
        maxlength: 200,
        default: null
    },

    emergency_contact_phone: {
        type: String,
        maxlength: 20,
        default: null
    },

    emergency_contact_relationship: {
        type: String,
        maxlength: 50,
        default: null
    },

    insurance_provider: {
        type: String,
        maxlength: 200,
        default: null
    },

    insurance_policy_number: {
        type: String,
        maxlength: 100,
        default: null
    },

    insurance_group_number: {
        type: String,
        maxlength: 100,
        default: null
    },

    preferred_pharmacy_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null,
        index: true
    },

    primary_doctor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DoctorProfile",
        default: null,
        index: true
    },

    allergies: {
        type: [String],
        default: []
    },

    chronic_conditions: {
        type: [String],
        default: []
    },

    current_medications: {
        type: [String],
        default: []
    },

    medical_history_summary: {
        type: String,
        default: null
    },

    family_medical_history: {
        type: [String],
        default: []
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
patientProfileSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
patientProfileSchema.index({ user_id: 1 }, { unique: true });
patientProfileSchema.index({ primary_doctor_id: 1 });
patientProfileSchema.index({ preferred_pharmacy_id: 1 });

const PatientProfile = mongoose.model("PatientProfile", patientProfileSchema);

export default PatientProfile;
