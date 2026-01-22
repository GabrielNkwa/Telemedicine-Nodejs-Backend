import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const userRoleSchema = new mongoose.Schema({
    role_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    role_type: {
        type: String,
        enum: [
            "patient",
            "doctor",
            "nurse",
            "pharmacist",
            "admin",
            "social_worker",
            "counselor",
            "lab_technician",
            "care_coordinator",
            "community_health_worker"
        ],
        required: true,
        index: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // foreign key reference to Organization model
        default: null,
        index: true
    },

    is_primary_role: {
        type: Boolean,
        default: false
    },

    role_status: {
        type: String,
        enum: ["active", "inactive", "pending_approval", "suspended"],
        required: true,
        index: true,
        default: "pending_approval"
    },

    approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        default: null
    },

    approved_at: {
        type: Date,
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
userRoleSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
userRoleSchema.index({ user_id: 1 });
userRoleSchema.index({ role_type: 1 });
userRoleSchema.index({ organization_id: 1 });
userRoleSchema.index({ role_status: 1 });

// Composite index on (user_id, role_type)
userRoleSchema.index({ user_id: 1, role_type: 1 });

const UserRole = mongoose.model("UserRole", userRoleSchema);

export default UserRole;
