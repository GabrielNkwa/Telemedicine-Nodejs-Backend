import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const commentSchema = new mongoose.Schema({
    comment_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    post_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post", // foreign key reference to Post model
        required: true,
        index: true
    },

    author_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    parent_comment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment", // self-reference for nested replies
        default: null,
        index: true
    },

    comment_content: {
        type: String,
        required: true
    },

    is_anonymous: {
        type: Boolean,
        default: false
    },

    like_count: {
        type: Number,
        default: 0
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
commentSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
commentSchema.index({ post_id: 1 });
commentSchema.index({ author_id: 1 });
commentSchema.index({ parent_comment_id: 1 });
commentSchema.index({ is_deleted: 1 });
commentSchema.index({ created_at: 1 });

// Composite index
commentSchema.index({ post_id: 1, created_at: 1 });

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
