import mongoose from "mongoose";

const adminPermSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  description: { type: String }
}, { timestamps: true });

// Prevent OverwriteModelError
const AdminPermission =
  mongoose.models.AdminPermission ||
  mongoose.model("AdminPermission", adminPermSchema);

export default AdminPermission;
