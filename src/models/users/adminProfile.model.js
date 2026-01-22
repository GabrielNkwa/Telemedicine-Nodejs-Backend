import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const adminProfileSchema = new mongoose.Schema({
    admin_profile_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true // one-to-one relationship with User
    },

    admin_level: {
        type: String,
        enum: ["super_admin", "org_admin", "moderator", "support_staff"],
        required: true,
        index: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null,
        index: true
    },

    permissions: {
        type: [String], // granular permissions stored as array of strings
        required: true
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
adminProfileSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

const AdminProfile = mongoose.model("AdminProfile", adminProfileSchema);

export default AdminProfile;
