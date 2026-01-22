import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const orderSchema = new mongoose.Schema({
    order_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    order_number: {
        type: String,
        maxlength: 50,
        unique: true,
        required: true,
        index: true
    },

    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PatientProfile", // foreign key reference to PatientProfile model
        required: true,
        index: true
    },

    prescription_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Prescription", // foreign key reference to Prescription model
        default: null,
        index: true
    },

    pharmacy_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // foreign key reference to Organization model
        required: true,
        index: true
    },

    order_type: {
        type: String,
        enum: ["prescription", "over_the_counter", "medical_supplies"],
        required: true
    },

    order_status: {
        type: String,
        enum: [
            "pending",
            "confirmed",
            "preparing",
            "ready_for_pickup",
            "out_for_delivery",
            "delivered",
            "cancelled"
        ],
        required: true,
        index: true
    },

    payment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Payment",
        required: true
    },

    payment_status: {
        type: String,
        enum: ["pending", "paid", "refunded"],
        required: true,
        index: true
    },

    subtotal: {
        type: Number,
        required: true
    },

    delivery_fee: {
        type: Number,
        default: 0.00
    },

    tax: {
        type: Number,
        default: 0.00
    },

    discount: {
        type: Number,
        default: null
    },

    total_amount: {
        type: Number,
        required: true
    },

    delivery_method: {
        type: String,
        enum: ["pickup", "home_delivery", "courier"],
        required: true
    },

    delivery_address: {
        type: String,
        default: null
    },

    delivery_instructions: {
        type: String,
        default: null
    },

    estimated_delivery_time: {
        type: Date,
        default: null
    },

    actual_delivery_time: {
        type: Date,
        default: null
    },

    tracking_number: {
        type: String,
        maxlength: 100,
        default: null
    },

    created_at: {
        type: Date,
        default: Date.now,
        index: true
    },

    updated_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
orderSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
orderSchema.index({ order_number: 1 }, { unique: true });
orderSchema.index({ patient_id: 1 });
orderSchema.index({ prescription_id: 1 });
orderSchema.index({ pharmacy_id: 1 });
orderSchema.index({ order_status: 1 });
orderSchema.index({ payment_status: 1 });
orderSchema.index({ created_at: 1 });

const Order = mongoose.model("Order", orderSchema);

export default Order;
