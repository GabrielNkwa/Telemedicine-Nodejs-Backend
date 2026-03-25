
import mongoose from "mongoose";

const orgDeliveryFeeSchema = new mongoose.Schema({
  organization_id: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: "NGN" },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

orgDeliveryFeeSchema.index({ organization_id: 1, is_active: 1 });

export default mongoose.model("OrgDeliveryFee", orgDeliveryFeeSchema);
