import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const insuranceProviderSchema = new mongoose.Schema({
    insurance_provider_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    provider_name: {
        type: String,
        maxlength: 255,
        required: true
    },

    provider_code: {
        type: String,
        maxlength: 50,
        unique: true,
        required: true,
        index: true
    },

    country: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    contact_phone: {
        type: String,
        maxlength: 20,
        default: null
    },

    contact_email: {
        type: String,
        maxlength: 255,
        default: null
    },

    website_url: {
        type: String,
        default: null
    },

    logo_url: {
        type: String,
        default: null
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
insuranceProviderSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
insuranceProviderSchema.index({ provider_code: 1 }, { unique: true });
insuranceProviderSchema.index({ country: 1 });
insuranceProviderSchema.index({ is_active: 1 });

const InsuranceProvider = mongoose.model("InsuranceProvider", insuranceProviderSchema);

export default InsuranceProvider;
