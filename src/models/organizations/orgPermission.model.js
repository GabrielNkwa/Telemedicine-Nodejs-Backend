import mongoose from "mongoose";

const orgPermSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  description: { type: String }
});

// Prevent OverwriteModelError
const OrgPermission =
  mongoose.models.AdminPermission ||
  mongoose.model("OrgPermission", orgPermSchema);

export default OrgPermission;
