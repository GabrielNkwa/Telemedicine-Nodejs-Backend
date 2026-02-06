import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const userSubscriptionSchema = new mongoose.Schema({
    subscription_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    tier_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SubscriptionTier", // foreign key reference to SubscriptionTier model
        required: true,
        index: true
    },

    status: {
        type: String,
        enum: ["active", "trial", "cancelled", "expired", "suspended"],
        required: true,
        index: true
    },

    billing_cycle: {
        type: String,
        enum: ["monthly", "annual"],
        required: true
    },

    start_date: {
        type: Date,
        required: true
    },

    end_date: {
        type: Date,
        default: null
    },

    trial_end_date: {
        type: Date,
        default: null
    },

    auto_renew: {
        type: Boolean,
        default: true
    },

    next_billing_date: {
        type: Date,
        default: null,
        index: true
    },

    cancellation_date: {
        type: Date,
        default: null
    },

    cancellation_reason: {
        type: String,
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
userSubscriptionSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
userSubscriptionSchema.index({ user_id: 1 });
userSubscriptionSchema.index({ tier_id: 1 });
userSubscriptionSchema.index({ status: 1 });
userSubscriptionSchema.index({ next_billing_date: 1 });

const UserSubscription = mongoose.model("UserSubscription", userSubscriptionSchema);

export default UserSubscription;
