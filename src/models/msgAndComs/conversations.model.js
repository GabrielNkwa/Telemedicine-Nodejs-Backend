import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const conversationSchema = new mongoose.Schema({
    conversation_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    conversation_type: {
        type: String,
        enum: ["one_on_one", "group", "consultation_chat", "support_chat"],
        required: true,
        index: true
    },

    related_consultation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Consultation", // foreign key reference to Consultation model
        default: null,
        index: true
    },

    is_archived: {
        type: Boolean,
        default: false
    },

    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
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
    },

    last_message_at: {
        type: Date,
        default: null,
        index: true
    }

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
conversationSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
conversationSchema.index({ conversation_type: 1 });
conversationSchema.index({ related_consultation_id: 1 });
conversationSchema.index({ created_by: 1 });
conversationSchema.index({ last_message_at: 1 });

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;
