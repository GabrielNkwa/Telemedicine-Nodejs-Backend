import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const counselorProfileSchema = new mongoose.Schema({
    counselor_profile_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true // one-to-one relationship with User
    },

    license_number: {
        type: String,
        maxlength: 100,
        required: true,
        unique: true
    },

    license_type: {
        type: String,
        enum: ["psychologist", "psychiatrist", "therapist", "counselor", "social_worker"],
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

    approach_methods: {
        type: [String],
        default: []
    },

    years_of_experience: {
        type: Number,
        required: true
    },

    treats_age_groups: {
        type: [String],
        default: []
    },

    consultation_fee: {
        type: Number,
        required: true
    },

    consultation_duration_minutes: {
        type: Number,
        default: 60
    },

    languages_spoken: {
        type: [String],
        default: []
    },

    credentials_verified: {
        type: Boolean,
        default: false,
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
counselorProfileSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

const CounselorProfile = mongoose.model("CounselorProfile", counselorProfileSchema);

export default CounselorProfile;
