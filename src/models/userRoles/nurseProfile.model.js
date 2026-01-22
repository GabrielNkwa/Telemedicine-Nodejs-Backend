import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const nurseProfileSchema = new mongoose.Schema({
    nurse_profile_id: {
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

    license_number: {
        type: String,
        maxlength: 100,
        unique: true,
        required: true
    },

    license_type: {
        type: String,
        enum: ["RN", "LPN", "NP", "CNS", "CRNA", "CNM"],
        required: true,
        index: true
    },

    license_expiry_date: {
        type: Date,
        required: true
    },

    specializations: {
        type: [String],
        default: []
    },

    years_of_experience: {
        type: Number,
        required: true
    },

    certifications: {
        type: [String],
        default: []
    },

    works_under_doctor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DoctorProfile",
        default: null,
        index: true
    },

    credentials_verified: {
        type: Boolean,
        default: false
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
nurseProfileSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
nurseProfileSchema.index({ user_id: 1 }, { unique: true });
nurseProfileSchema.index({ license_number: 1 }, { unique: true });
nurseProfileSchema.index({ license_type: 1 });
nurseProfileSchema.index({ works_under_doctor_id: 1 });

const NurseProfile = mongoose.model("NurseProfile", nurseProfileSchema);

export default NurseProfile;
