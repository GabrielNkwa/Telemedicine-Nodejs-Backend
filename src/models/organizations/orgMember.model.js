import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const organizationMemberSchema = new mongoose.Schema({
    membership_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // foreign key reference to Organization model
        required: true,
        index: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    role_in_organization: {
        type: String,
        enum: ["owner", "admin", "doctor", "nurse", "pharmacist", "staff", "billing_manager"],
        required: true
    },

    permissions: {
        type: [String], // Array of granular permissions
        default: []
    },

    employment_type: {
        type: String,
        enum: ["full_time", "part_time", "contractor", "volunteer"],
        required: true
    },

    joined_at: {
        type: Date,
        default: Date.now
    },

    left_at: {
        type: Date,
        default: null
    },

    status: {
        type: String,
        enum: ["active", "inactive", "on_leave"],
        required: true,
        index: true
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
organizationMemberSchema.pre("save", function() {
    this.updated_at = Date.now();
});


const OrganizationMember = mongoose.model("OrganizationMember", organizationMemberSchema);

export default OrganizationMember;
