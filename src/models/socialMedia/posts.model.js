import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const postSchema = new mongoose.Schema({
    post_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    author_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    post_type: {
        type: String,
        enum: ["text", "image", "video", "article", "poll", "health_tip", "experience_share"],
        required: true,
        index: true
    },

    content: {
        type: String,
        required: true
    },

    media_urls: {
        type: [String],
        default: []
    },

    tags: {
        type: [String],
        default: []
    },

    mentioned_users: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User",
        default: []
    },

    visibility: {
        type: String,
        enum: ["public", "followers_only", "private", "community_only"],
        default: "public",
        index: true
    },

    community_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Community",
        default: null,
        index: true
    },

    is_anonymous: {
        type: Boolean,
        default: false
    },

    is_verified_health_info: {
        type: Boolean,
        default: false
    },

    verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    view_count: {
        type: Number,
        default: 0,
        index: true
    },

    like_count: {
        type: Number,
        default: 0,
        index: true
    },

    comment_count: {
        type: Number,
        default: 0
    },

    share_count: {
        type: Number,
        default: 0
    },

    is_pinned: {
        type: Boolean,
        default: false
    },

    is_edited: {
        type: Boolean,
        default: false
    },

    edited_at: {
        type: Date,
        default: null
    },

    is_deleted: {
        type: Boolean,
        default: false,
        index: true
    },

    deleted_at: {
        type: Date,
        default: null
    },

    created_at: {
        type: Date,
        default: Date.now,
        index: true
    },

    updated_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
postSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
postSchema.index({ author_id: 1 });
postSchema.index({ post_type: 1 });
postSchema.index({ visibility: 1 });
postSchema.index({ community_id: 1 });
postSchema.index({ is_deleted: 1 });
postSchema.index({ created_at: 1 });
postSchema.index({ like_count: 1 });
postSchema.index({ view_count: 1 });

// Full-text index for content
postSchema.index({ content: "text" });

const Post = mongoose.model("Post", postSchema);

export default Post;
