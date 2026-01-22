import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const conversationParticipantSchema = new mongoose.Schema({
    participant_id: {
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

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    role_in_conversation: {
        type: String,
        enum: ["patient", "provider", "admin", "support_agent"],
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

    last_read_at: {
        type: Date,
        default: null
    },

    notification_preference: {
        type: String,
        enum: ["all", "mentions_only", "none"],
        default: "all"
    },

    is_muted: {
        type: Boolean,
        default: false
    }

}, { timestamps: false }); // explicit joined_at, left_at, last_read_at fields

// Indexes
conversationParticipantSchema.index({ conversation_id: 1 });
conversationParticipantSchema.index({ user_id: 1 });

// Composite index
conversationParticipantSchema.index({ conversation_id: 1, user_id: 1 });

const ConversationParticipant = mongoose.model("ConversationParticipant", conversationParticipantSchema);

export default ConversationParticipant;
