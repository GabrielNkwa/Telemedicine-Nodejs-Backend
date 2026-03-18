import mongoose from "mongoose";

const deliveryFeeSchema = new mongoose.Schema(
    {
        name: { type: String, default: "Standard Delivery" }, // optional label
        amount: { type: Number, required: true }, // fee in currency units
        currency: { type: String, default: "USD" }, // or NGN depending on your setup
        is_active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model("DeliveryFee", deliveryFeeSchema);
