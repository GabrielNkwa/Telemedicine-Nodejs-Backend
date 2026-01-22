import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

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

    payee_user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
        index: true
    },

    payee_organization_id: {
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
        default: "USD"
    },

    payment_method: {
        type: String,
        enum: ["card", "bank_transfer", "wallet", "insurance", "mobile_money"],
        required: true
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
        maxlength: 50,
        required: true,
        index: true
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

    created_at: {
        type: Date,
        default: Date.now
    },

    updated_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false });

// Middleware to auto-update `updated_at`
paymentSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
paymentSchema.index({ transaction_reference: 1 }, { unique: true });
paymentSchema.index({ payer_user_id: 1 });
paymentSchema.index({ payer_organization_id: 1 });
paymentSchema.index({ payee_user_id: 1 });
paymentSchema.index({ payee_organization_id: 1 });
paymentSchema.index({ payment_type: 1 });
paymentSchema.index({ payment_status: 1 });
paymentSchema.index({ payment_gateway: 1 });
paymentSchema.index({ related_entity_id: 1 });
paymentSchema.index({ paid_at: 1 });

// Composite index
paymentSchema.index({ payer_user_id: 1, payment_status: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
