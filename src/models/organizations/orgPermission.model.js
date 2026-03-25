import mongoose from "mongoose";

const orgPermSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  description: { type: String }
}, { timestamps: true });

// Prevent OverwriteModelError
const OrgPermission =
  mongoose.models.OrgPermission ||
  mongoose.model("OrgPermission", orgPermSchema);

export default OrgPermission;
