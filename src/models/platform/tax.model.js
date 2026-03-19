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

// Add compound index for queries filtering on is_active and sorting by createdAt
taxConfigSchema.index({ is_active: 1, createdAt: -1 });

export default mongoose.model("TaxConfig", taxConfigSchema);
