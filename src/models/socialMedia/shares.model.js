import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const shareSchema = new mongoose.Schema({
    share_id: {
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

    shared_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    share_destination: {
        type: String,
        enum: ["timeline", "community", "direct_message", "external"],
        required: true,
        index: true
    },

    shared_to_community_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Community",
        default: null
    },

    share_comment: {
        type: String,
        default: null
    },

    created_at: {
        type: Date,
        default: Date.now,
        index: true
    }

}, { timestamps: false }); // explicit created_at field

// Indexes
shareSchema.index({ post_id: 1 });
shareSchema.index({ shared_by: 1 });
shareSchema.index({ share_destination: 1 });
shareSchema.index({ created_at: 1 });

const Share = mongoose.model("Share", shareSchema);

export default Share;
