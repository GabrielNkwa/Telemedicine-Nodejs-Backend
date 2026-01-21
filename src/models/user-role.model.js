import mongoose from "mongoose"

const userRoleSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    role_type: {
        type: String,
        enum: [
            "patient", "doctor", "nurse", 
            "pharmacist", "admin", 
            "social_worker", "counselor", 
            "lab_technician", "care_coordinator", 
            "community_health_worker"
        ],
        required: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organisation",
        required: true
    },

    is_primary_role: {
        type: Boolean,
        default: false
    },

    role_status: {
        type: String,
        enum: [
            "active", "inactive", "pending_approval", "suspended"
        ],
        required: true
    },

    approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false
    },

    approved_at: { 
        type: Date, 
        required: false, 
        default: null 
    }

}, {timestamps: true})

const UserRole = mongoose.model("UserRole", userRoleSchema)

export default UserRole