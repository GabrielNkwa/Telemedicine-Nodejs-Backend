import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const suggestImpSchema = new mongoose.Schema({
    suggestion_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    category: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    title: {
        type: String,
        maxlength: 255,
        required: true
    },

    description: {
        type: String,
        maxlength: 2000,
        default: null
    },

    urgency: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium",
        required: true,
        index: true
    },

    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",   // reference to User model
        required: true,
        index: true
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
        required: true,
        index: true
    },

    tags: {
        type: [String],
        default: []
    },

    votes: {
        type: Number,
        default: 0
    },

    comments: {
        type: [{
            user_id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            },
            comment: String,
            commented_at: Date
        }],
        default: []
    }

}, { timestamps: true });

// Remove sensitive/internal fields from JSON output
suggestImpSchema.set("toJSON", {
    virtuals: true,
    transform: (doc, ret) => {
        delete ret.__v;
        return ret;
    }
});

suggestImpSchema.set("toObject", { virtuals: true });

const SuggestImp = mongoose.model("SuggestImp", suggestImpSchema);

export default SuggestImp;
