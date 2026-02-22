import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const paymentMethodSchema = new mongoose.Schema({
    payment_method_id: {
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

    method_type: {
        type: String,
        enum: ["credit_card", "debit_card", "bank_transfer", "digital_wallet"],
        required: true
    },

    is_default: {
        type: Boolean,
        default: false,
        index: true
    },

    card_last_four: {
        type: String,
        maxlength: 4,
        default: null
    },

    card_brand: {
        type: String,
        maxlength: 50,
        default: null
    },

    expiry_month: {
        type: Number,
        min: 1,
        max: 12,
        default: null
    },

    expiry_year: {
        type: Number,
        default: null
    },

    billing_address: {
        type: String,
        default: null
    },

    payment_gateway_token: {
        type: String,
        maxlength: 255,
        required: true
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
paymentMethodSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
paymentMethodSchema.index({ user_id: 1 });
paymentMethodSchema.index({ is_default: 1 });
paymentMethodSchema.index({ is_active: 1 });

const PaymentMethod = mongoose.model("PaymentMethod", paymentMethodSchema);

export default PaymentMethod;
