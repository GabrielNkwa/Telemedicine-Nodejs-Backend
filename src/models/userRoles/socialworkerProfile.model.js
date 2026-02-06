import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const socialWorkerProfileSchema = new mongoose.Schema({
    social_worker_profile_id: {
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
        default: null
    },

    license_type: {
        type: String,
        enum: ["LSW", "LCSW", "CHW", "peer_specialist"],
        default: null,
        index: true
    },

    areas_of_focus: {
        type: [String],
        default: []
    },

    languages_spoken: {
        type: [String],
        default: []
    },

    service_regions: {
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

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null,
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
socialWorkerProfileSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
socialWorkerProfileSchema.index({ user_id: 1 }, { unique: true });
socialWorkerProfileSchema.index({ organization_id: 1 });
socialWorkerProfileSchema.index({ license_type: 1 });

const SocialWorkerProfile = mongoose.model("SocialWorkerProfile", socialWorkerProfileSchema);

export default SocialWorkerProfile;
