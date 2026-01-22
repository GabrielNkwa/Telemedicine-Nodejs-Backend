import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const messageSchema = new mongoose.Schema({
    message_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    conversation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation", // foreign key reference to Conversation model
        required: true,
        index: true
    },

    sender_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    message_content: {
        type: String,
        required: true
    },

    message_type: {
        type: String,
        enum: ["text", "image", "file", "audio", "video", "system_notification"],
        required: true
    },

    file_url: {
        type: String,
        default: null
    },

    file_name: {
        type: String,
        maxlength: 255,
        default: null
    },

    file_size_bytes: {
        type: Number,
        default: null
    },

    is_edited: {
        type: Boolean,
        default: false
    },

    edited_at: {
        type: Date,
        default: null
    },

    replied_to_message_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message", // self-reference to another Message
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

    read_by: {
        type: [mongoose.Schema.Types.ObjectId], // array of user_ids
        ref: "User",
        default: []
    },

    reactions: {
        type: [Object], // array of reaction objects (emoji + user_id)
        default: []
    },

    sent_at: {
        type: Date,
        required: true,
        index: true
    },

    created_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at field

// Indexes
messageSchema.index({ conversation_id: 1 });
messageSchema.index({ sender_id: 1 });
messageSchema.index({ sent_at: 1 });
messageSchema.index({ is_deleted: 1 });

// Composite index
messageSchema.index({ conversation_id: 1, sent_at: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;
