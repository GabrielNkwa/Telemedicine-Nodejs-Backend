import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const medicationInventorySchema = new mongoose.Schema({
    inventory_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // foreign key reference to Organization model
        required: true,
        index: true
    },

    medication_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication", // foreign key reference to Medication model
        required: true,
        index: true
    },

    batch_number: {
        type: String,
        maxlength: 100,
        required: true
    },

    quantity_in_stock: {
        type: Number,
        required: true
    },

    unit_price: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    cost_price: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    expiry_date: {
        type: Date,
        required: true,
        index: true
    },

    supplier: {
        type: String,
        maxlength: 200,
        default: null
    },

    reorder_level: {
        type: Number,
        required: true
    },

    reorder_quantity: {
        type: Number,
        required: true
    },

    location_in_pharmacy: {
        type: String,
        maxlength: 100,
        default: null
    },

    status: {
        type: String,
        enum: ["in_stock", "low_stock", "out_of_stock", "expired", "recalled"],
        required: true,
        index: true
    },

    last_restocked_at: {
        type: Date,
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
medicationInventorySchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
medicationInventorySchema.index({ organization_id: 1 });
medicationInventorySchema.index({ medication_id: 1 });
medicationInventorySchema.index({ status: 1 });
medicationInventorySchema.index({ expiry_date: 1 });

// Composite index
medicationInventorySchema.index({ organization_id: 1, medication_id: 1 });

const MedicationInventory = mongoose.model("MedicationInventory", medicationInventorySchema);

export default MedicationInventory;
