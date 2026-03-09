import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const adminPermissionSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  description: { type: String }
});

const Permission = mongoose.model("AdminPermission", adminPermissionSchema);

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
        ref: "User", // foreign key reference to User model
        unique: true,
        required: true
    },

    admin_level: {
        type: String,
        enum: ["super_admin", "org_admin", "moderator", "support_staff"],
        required: true,
        index: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // foreign key reference to Organization model
        default: null,
        index: true
    },

    permissions: {
        type: [String], // Array of granular permissions
        default: []
    },
    
    credentials_verified: {
        type: Boolean,
        default: false,
        index: true
    },
    
    verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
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
adminProfileSchema.pre("save", function() {
    this.updated_at = Date.now();
});

const AdminProfile = mongoose.model("AdminProfile", adminProfileSchema);

export default AdminProfile;
