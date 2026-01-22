import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const reactionSchema = new mongoose.Schema({
    reaction_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    target_entity_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
    },

    target_entity_type: {
        type: String,
        enum: ["post", "comment"],
        required: true,
        index: true
    },

    reaction_type: {
        type: String,
        enum: ["like", "love", "support", "insightful", "helpful"],
        required: true
    },

    created_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at field

// Indexes
reactionSchema.index({ user_id: 1 });
reactionSchema.index({ target_entity_id: 1 });
reactionSchema.index({ target_entity_type: 1 });

// Composite index
reactionSchema.index({ target_entity_id: 1, target_entity_type: 1 });

// Unique composite constraint
reactionSchema.index(
    { user_id: 1, target_entity_id: 1, target_entity_type: 1, reaction_type: 1 },
    { unique: true }
);

const Reaction = mongoose.model("Reaction", reactionSchema);

export default Reaction;
