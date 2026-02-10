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

    credentials_verified: {
        type: Boolean,
        default: false
    },
    
    verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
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
socialWorkerProfileSchema.pre("save", function() {
    this.updated_at = Date.now();
});

socialWorkerProfileSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.license_number;
        delete ret.license_type;
        delete ret.credentials_verified;
        delete ret.verified_by;
        return ret;
    }
})

const SocialWorkerProfile = mongoose.model("SocialWorkerProfile", socialWorkerProfileSchema);

export default SocialWorkerProfile;
