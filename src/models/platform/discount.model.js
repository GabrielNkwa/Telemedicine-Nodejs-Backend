import mongoose from "mongoose";

const discountSchema = new mongoose.Schema(
    {
        code: { type: String, required: true }, // coupon code
        description: { type: String },
        discount_type: { type: String, enum: ["percentage", "fixed"], required: true },
        value: { type: Number, required: true }, // % or fixed amount
        start_date: { type: Date },
        end_date: { type: Date },
        is_active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model("Discount", discountSchema);
