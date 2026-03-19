import mongoose from "mongoose";

const discountSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, unique: true }, // coupon code
        description: { type: String },
        discount_type: { type: String, enum: ["percentage", "fixed"], required: true },
        value: { 
            type: Number, 
            required: true,
            min: [0, "Discount value cannot be negative"],
            validate: {
                validator: function(v) {
                    if (this.discount_type === "percentage") {
                        return v <= 100;
                    }
                    return true;
                },
                message: "Percentage discount cannot exceed 100"
            }
        },
        start_date: { type: Date },
        end_date: { type: Date },
        is_active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model("Discount", discountSchema);
