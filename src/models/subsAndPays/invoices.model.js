import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const invoiceSchema = new mongoose.Schema({
    invoice_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    invoice_number: {
        type: String,
        maxlength: 50,
        unique: true,
        required: true,
        index: true
    },

    payment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Payment", // foreign key reference to Payment model
        required: true,
        index: true
    },

    billed_to_user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
        index: true
    },

    billed_to_organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null,
        index: true
    },

    billed_by_organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null
    },

    invoice_date: {
        type: Date,
        required: true
    },

    due_date: {
        type: Date,
        required: true,
        index: true
    },

    line_items: {
        type: [Object], // Array of itemized charges
        required: true
    },

    subtotal: {
        type: Number, // DECIMAL(10,2) equivalent
        required: true
    },

    tax_amount: {
        type: Number,
        default: 0.00
    },

    discount_amount: {
        type: Number,
        default: null
    },

    total_amount: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        enum: ["draft", "sent", "paid", "overdue", "cancelled"],
        required: true,
        index: true
    },

    pdf_url: {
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

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
invoiceSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
invoiceSchema.index({ invoice_number: 1 }, { unique: true });
invoiceSchema.index({ payment_id: 1 });
invoiceSchema.index({ billed_to_user_id: 1 });
invoiceSchema.index({ billed_to_organization_id: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ due_date: 1 });

const Invoice = mongoose.model("Invoice", invoiceSchema);

export default Invoice;
