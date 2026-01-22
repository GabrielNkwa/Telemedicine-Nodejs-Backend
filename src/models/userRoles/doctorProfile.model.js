import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const doctorProfileSchema = new mongoose.Schema({
    doctor_profile_id: {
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

    specialization: {
        type: String,
        maxlength: 200,
        required: true,
        index: true
    },

    subspecialties: {
        type: [String],
        default: []
    },

    license_number: {
        type: String,
        maxlength: 100,
        unique: true,
        required: true
    },

    license_issuing_authority: {
        type: String,
        maxlength: 200,
        required: true
    },

    license_expiry_date: {
        type: Date,
        required: true
    },

    years_of_experience: {
        type: Number,
        required: true
    },

    medical_school: {
        type: String,
        maxlength: 200,
        default: null
    },

    residency_program: {
        type: String,
        maxlength: 200,
        default: null
    },

    board_certifications: {
        type: [String],
        default: []
    },

    hospital_affiliations: {
        type: [String],
        default: []
    },

    consultation_fee: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    consultation_duration_minutes: {
        type: Number,
        default: 30
    },

    languages_spoken: {
        type: [String],
        default: []
    },

    accepts_insurance: {
        type: Boolean,
        default: true
    },

    insurance_networks: {
        type: [String],
        default: []
    },

    bio_professional: {
        type: String,
        default: null
    },

    credentials_verified: {
        type: Boolean,
        default: false,
        index: true
    },

    verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    verified_at: {
        type: Date,
        default: null
    },

    rating_average: {
        type: Number, // DECIMAL(3,2) equivalent
        default: 0.00,
        index: true
    },

    total_consultations: {
        type: Number,
        default: 0
    },

    availability_schedule: {
        type: [String], // could be structured JSON, simplified as array
        default: []
    },

    is_accepting_patients: {
        type: Boolean,
        default: true,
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
doctorProfileSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
doctorProfileSchema.index({ user_id: 1 }, { unique: true });
doctorProfileSchema.index({ license_number: 1 }, { unique: true });
doctorProfileSchema.index({ specialization: 1 });
doctorProfileSchema.index({ credentials_verified: 1 });
doctorProfileSchema.index({ rating_average: 1 });
doctorProfileSchema.index({ is_accepting_patients: 1 });

const DoctorProfile = mongoose.model("DoctorProfile", doctorProfileSchema);

export default DoctorProfile;
