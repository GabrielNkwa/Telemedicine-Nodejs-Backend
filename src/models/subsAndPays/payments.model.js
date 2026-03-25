import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const VendorPaymentSchema = new mongoose.Schema({
    organization_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Organization", 
        required: true 
    },
    
    subtotal: { 
        type: Number, 
        required: true 
    },

    platform_fee: { 
        type: Number, 
        required: true 
    },

    vendor_payout: { 
        type: Number, 
        required: true 
    },

    payout_status: { 
        type: String, 
        enum: ["pending", "paid", "failed"], 
        default: "pending" 
    }
});

const paymentSchema = new mongoose.Schema({
    payment_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    payer_user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
        required: true
    },

    payer_organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null,
        index: true
    },

    payment_type: {
        type: String,
        enum: [
            "consultation",
            "subscription",
            "medication",
            "lab_test",
            "delivery_fee",
            "copay",
            "product_purchase"
        ],
        required: true,
        index: true
    },

    amount: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    currency: {
        type: String,
        maxlength: 3,
        default: "NGN"
    },

    payment_method: {
        type: String,
        enum: ["card", "bank_transfer", "wallet", "insurance", "mobile_money", "pending"],
        default: "pending"
    },

    payment_status: {
        type: String,
        enum: ["pending", "completed", "failed", "refunded", "disputed"],
        required: true,
        index: true
    },

    transaction_reference: {
        type: String,
        maxlength: 100,
        unique: true,
        required: true
    },

    payment_gateway: {
        type: String,
        enum: ["paystack", "flutterwave", "stripe", "pending"],
        default: "pending"
    },

    gateway_transaction_id: {
        type: String,
        maxlength: 255,
        default: null
    },

    related_entity_id: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
        index: true
    },

    related_entity_type: {
        type: String,
        maxlength: 50,
        default: null
    },

    payment_metadata: {
        type: Object,
        default: {}
    },

    paid_at: {
        type: Date,
        default: null,
        index: true
    },

    refunded_at: {
        type: Date,
        default: null
    },

    refund_amount: {
        type: Number,
        default: null
    },

    refund_reason: {
        type: String,
        default: null
    },

    vendor_payments: {
        type: [VendorPaymentSchema],
        default: []
    }

}, { timestamps: true });

// Composite index
paymentSchema.index({ payer_user_id: 1, payment_status: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
