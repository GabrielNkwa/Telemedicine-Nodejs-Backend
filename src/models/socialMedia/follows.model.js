import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const followSchema = new mongoose.Schema({
    follow_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    follower_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    following_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    followed_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit followed_at field

// Indexes
followSchema.index({ follower_id: 1 });
followSchema.index({ following_id: 1 });

// Composite index
followSchema.index({ follower_id: 1, following_id: 1 }, { unique: true });

const Follow = mongoose.model("Follow", followSchema);

export default Follow;
