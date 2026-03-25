import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const getAnswerSchema = new mongoose.Schema({
    answer_id: {
        type: String,
        default: uuidv4,
        unique: true,
        index: true,
        required: true
    },

    question: {
        type: String,
        maxlength: 500,
        required: true,
        index: true
    },

    answer: {
        type: String,
        maxlength: 5000,
        required: true
    },

    category: {
        type: String,
        maxlength: 100,
        index: true
    },

    tags: {
        type: [String],
        default: []
    },

    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    status: {
        type: String,
        enum: ["draft", "published", "archived"],
        default: "draft",
        index: true
    },

    helpful_votes: {
        type: Number,
        default: 0
    },

    not_helpful_votes: {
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
        commented_at: {
            type: Date,
            default: Date.now
        }
        }],
        default: []
    }

}, { timestamps: true });

// Clean JSON output
getAnswerSchema.set("toJSON", {
    virtuals: true,
    transform: (doc, ret) => {
        delete ret.__v;
        return ret;
    }
});

const GetAnswer = mongoose.model("GetAnswer", getAnswerSchema);

export default GetAnswer;
