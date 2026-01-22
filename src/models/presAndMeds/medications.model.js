import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const medicationSchema = new mongoose.Schema({
    medication_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    medication_name: {
        type: String,
        maxlength: 255,
        required: true,
        index: true
    },

    generic_name: {
        type: String,
        maxlength: 255,
        required: true,
        index: true
    },

    brand_names: {
        type: [String], // Array of brand names
        default: []
    },

    drug_class: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    controlled_substance_schedule: {
        type: String,
        enum: ["I", "II", "III", "IV", "V", "non_controlled"],
        default: null
    },

    forms_available: {
        type: [String], // e.g., tablet, capsule, syrup
        required: true
    },

    strengths_available: {
        type: [String], // e.g., "10mg", "250mg"
        required: true
    },

    manufacturer: {
        type: String,
        maxlength: 200,
        default: null
    },

    description: {
        type: String,
        default: null
    },

    indications: {
        type: [String],
        default: []
    },

    contraindications: {
        type: [String],
        default: []
    },

    side_effects: {
        type: [String],
        default: []
    },

    interactions: {
        type: [String],
        default: []
    },

    pregnancy_category: {
        type: String,
        maxlength: 10,
        default: null
    },

    requires_prescription: {
        type: Boolean,
        default: true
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
medicationSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
medicationSchema.index({ medication_name: 1 });
medicationSchema.index({ generic_name: 1 });
medicationSchema.index({ drug_class: 1 });
medicationSchema.index({ is_active: 1 });

// Full-text index on medication_name and generic_name
medicationSchema.index({ medication_name: "text", generic_name: "text" });

const Medication = mongoose.model("Medication", medicationSchema);

export default Medication;
