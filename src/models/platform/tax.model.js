import mongoose from "mongoose";

const taxConfigSchema = new mongoose.Schema(
    {
        name: { type: String, default: "VAT" },
        vat_percentage: { type: Number, required: true }, // e.g. 7.5
        country: { type: String, default: "Nigeria" }, // optional
        is_active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model("TaxConfig", taxConfigSchema);
