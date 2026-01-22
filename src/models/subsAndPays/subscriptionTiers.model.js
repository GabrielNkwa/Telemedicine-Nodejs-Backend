import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const subscriptionTierSchema = new mongoose.Schema({
    tier_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    tier_name: {
        type: String,
        maxlength: 100,
        required: true
    },

    tier_type: {
        type: String,
        enum: ["individual", "organization"],
        required: true,
        index: true
    },

    price_monthly: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    price_annual: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    currency: {
        type: String,
        maxlength: 3,
        default: "USD"
    },

    features: {
        type: [String], // Array of included features
        required: true
    },

    max_users: {
        type: Number,
        default: null
    },

    max_consultations_per_month: {
        type: Number,
        default: null
    },

    max_storage_gb: {
        type: Number,
        required: true
    },

    priority_support: {
        type: Boolean,
        default: false
    },

    white_label_option: {
        type: Boolean,
        default: false
    },

    api_access: {
        type: Boolean,
        default: false
    },

    analytics_access: {
        type: String,
        enum: ["basic", "advanced", "custom"],
        default: "basic"
    },

    is_active: {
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
subscriptionTierSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
subscriptionTierSchema.index({ tier_type: 1 });
subscriptionTierSchema.index({ is_active: 1 });

const SubscriptionTier = mongoose.model("SubscriptionTier", subscriptionTierSchema);

export default SubscriptionTier;
