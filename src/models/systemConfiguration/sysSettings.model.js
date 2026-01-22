import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const systemSettingSchema = new mongoose.Schema({
    setting_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    setting_key: {
        type: String,
        maxlength: 200,
        unique: true,
        required: true,
        index: true
    },

    setting_value: {
        type: String,
        required: true
    },

    setting_type: {
        type: String,
        enum: ["string", "number", "boolean", "json"],
        required: true
    },

    setting_category: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    description: {
        type: String,
        required: true
    },

    is_public: {
        type: Boolean,
        default: false,
        index: true
    },

    updated_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        default: null
    },

    updated_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit updated_at field

// Middleware to auto-update `updated_at`
systemSettingSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
systemSettingSchema.index({ setting_key: 1 }, { unique: true });
systemSettingSchema.index({ setting_category: 1 });
systemSettingSchema.index({ is_public: 1 });

const SystemSetting = mongoose.model("SystemSetting", systemSettingSchema);

export default SystemSetting;
