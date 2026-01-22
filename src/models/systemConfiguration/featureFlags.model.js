import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const featureFlagSchema = new mongoose.Schema({
    flag_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    flag_name: {
        type: String,
        maxlength: 200,
        unique: true,
        required: true,
        index: true
    },

    description: {
        type: String,
        required: true
    },

    is_enabled: {
        type: Boolean,
        default: false,
        index: true
    },

    enabled_for_users: {
        type: [mongoose.Schema.Types.ObjectId], // array of User IDs
        ref: "User",
        default: []
    },

    enabled_for_organizations: {
        type: [mongoose.Schema.Types.ObjectId], // array of Organization IDs
        ref: "Organization",
        default: []
    },

    enabled_percentage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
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
featureFlagSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
featureFlagSchema.index({ flag_name: 1 }, { unique: true });
featureFlagSchema.index({ is_enabled: 1 });

const FeatureFlag = mongoose.model("FeatureFlag", featureFlagSchema);

export default FeatureFlag;
