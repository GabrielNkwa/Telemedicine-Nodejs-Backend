import mongoose from "mongoose";

const patientProfileSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    blood_group: {
        type: String,
        enum: [
            "A+", "A-", 
            "B+", "B-", 
            "O+", "O-", 
            "AB=", "AB-"
        ],
        default: ""
    },

    height_cm: {
        type: Number,
        default: "",
        min: 0,          // no negative weights
        max: 999.99,     // fits DECIMAL(5,2) range
        set: v => Math.round(v * 100) / 100 // rounds to 2 decimal places
    },

    weight_kg: {
        type: Number,
        default: "",
        min: 0,          // no negative weights
        max: 999.99,     // fits DECIMAL(5,2) range
        set: v => Math.round(v * 100) / 100 // rounds to 2 decimal places
    },

    emergency_contact_name: {
        type: String,
        maxlength: 200,
        default: ""
    },

    emergency_contact_phone: {
        type: String,
        maxlength: 20,
        default: "",
    },

    emergency_contact_relationship: {
        type: String,
        maxlength: 50,
        default: ""
    },

    insurance_provider: {
        type: String,
        default: ""
    },

    insurance_policy_number: {
        type: String,
        maxlength: 100,
        default: ""
    },

    insurance_group_number: {
        type: String,
        maxlength: 100,
        default: ""
    },

    preferred_pharmacy_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    primary_doctor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    doctor_profile_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DoctorProfile",
        required: true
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
        default: ""
    },

    family_medical_history: {
        type: String,
        default: ""
    },

}, {timestamps: true})

const patientProfile = mongoose.model("patientProfile", patientProfileSchema)

export default patientProfile

