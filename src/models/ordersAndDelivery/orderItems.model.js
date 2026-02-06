import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const orderItemSchema = new mongoose.Schema({
    order_item_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    order_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order", // foreign key reference to Order model
        required: true,
        index: true
    },

    prescription_item_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PrescriptionItem", // foreign key reference to PrescriptionItem model
        default: null,
        index: true
    },

    medication_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication", // foreign key reference to Medication model
        default: null,
        index: true
    },

    product_name: {
        type: String,
        maxlength: 255,
        required: true
    },

    quantity: {
        type: Number,
        required: true
    },

    unit_price: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    total_price: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    is_substituted: {
        type: Boolean,
        default: false
    },

    substituted_with_medication_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication",
        default: null
    },

    status: {
        type: String,
        enum: ["pending", "dispensed", "out_of_stock", "cancelled"],
        required: true,
        index: true
    },

    created_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at field

// Indexes
orderItemSchema.index({ order_id: 1 });
orderItemSchema.index({ prescription_item_id: 1 });
orderItemSchema.index({ medication_id: 1 });
orderItemSchema.index({ status: 1 });

const OrderItem = mongoose.model("OrderItem", orderItemSchema);

export default OrderItem;
