import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const prescriptionItemSchema = new mongoose.Schema({
    prescription_item_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    prescription_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Prescription", // foreign key reference to Prescription model
        required: true,
        index: true
    },

    medication_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication", // foreign key reference to Medication model
        required: true,
        index: true
    },

    medication_name: {
        type: String,
        maxlength: 255,
        required: true
    },

    dosage: {
        type: String,
        maxlength: 100,
        required: true
    },

    form: {
        type: String,
        maxlength: 50,
        required: true
    },

    quantity: {
        type: Number,
        required: true
    },

    quantity_unit: {
        type: String,
        maxlength: 50,
        required: true
    },

    frequency: {
        type: String,
        maxlength: 100,
        required: true
    },

    duration_days: {
        type: Number,
        required: true
    },

    route: {
        type: String,
        maxlength: 50,
        required: true
    },

    instructions: {
        type: String,
        required: true
    },

    is_generic_allowed: {
        type: Boolean,
        default: true
    },

    is_dispensed: {
        type: Boolean,
        default: false,
        index: true
    },

    dispensed_at: {
        type: Date,
        default: null
    },

    dispensed_quantity: {
        type: Number,
        default: null
    },

    created_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at field

// Indexes
prescriptionItemSchema.index({ prescription_id: 1 });
prescriptionItemSchema.index({ medication_id: 1 });
prescriptionItemSchema.index({ is_dispensed: 1 });

const PrescriptionItem = mongoose.model("PrescriptionItem", prescriptionItemSchema);

export default PrescriptionItem;
