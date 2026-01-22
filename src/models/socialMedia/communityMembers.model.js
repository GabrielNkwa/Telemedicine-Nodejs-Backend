import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const communityMemberSchema = new mongoose.Schema({
    membership_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    community_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Community", // foreign key reference to Community model
        required: true,
        index: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    role: {
        type: String,
        enum: ["member", "moderator", "admin"],
        default: "member",
        index: true
    },

    joined_at: {
        type: Date,
        default: Date.now
    },

    invitation_status: {
        type: String,
        enum: ["invited", "requested", "approved", "rejected"],
        default: null
    },

    invited_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    is_muted: {
        type: Boolean,
        default: false
    },

    notification_preference: {
        type: String,
        enum: ["all", "important_only", "none"],
        default: "all"
    }

}, { timestamps: false }); // explicit joined_at field

// Indexes
communityMemberSchema.index({ community_id: 1 });
communityMemberSchema.index({ user_id: 1 });
communityMemberSchema.index({ role: 1 });

// Composite index
communityMemberSchema.index({ community_id: 1, user_id: 1 });

const CommunityMember = mongoose.model("CommunityMember", communityMemberSchema);

export default CommunityMember;
