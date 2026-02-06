import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const communitySchema = new mongoose.Schema({
    community_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    community_name: {
        type: String,
        maxlength: 255,
        required: true
    },

    community_description: {
        type: String,
        required: true
    },

    community_type: {
        type: String,
        enum: ["condition_support", "wellness", "mental_health", "caregivers", "local_health"],
        required: true,
        index: true
    },

    related_health_topic: {
        type: String,
        maxlength: 200,
        default: null
    },

    avatar_url: {
        type: String,
        default: null
    },

    cover_photo_url: {
        type: String,
        default: null
    },

    privacy: {
        type: String,
        enum: ["public", "private", "closed"],
        default: "public",
        index: true
    },

    requires_approval: {
        type: Boolean,
        default: false
    },

    member_count: {
        type: Number,
        default: 0,
        index: true
    },

    post_count: {
        type: Number,
        default: 0
    },

    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    moderated_by: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User",
        default: []
    },

    rules: {
        type: String,
        default: null
    },

    is_verified: {
        type: Boolean,
        default: false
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
communitySchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
communitySchema.index({ community_type: 1 });
communitySchema.index({ privacy: 1 });
communitySchema.index({ created_by: 1 });
communitySchema.index({ member_count: 1 });

// Full-text index for name + description
communitySchema.index({ community_name: "text", community_description: "text" });

const Community = mongoose.model("Community", communitySchema);

export default Community;
