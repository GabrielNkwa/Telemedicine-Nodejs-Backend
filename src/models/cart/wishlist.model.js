import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const wishlistSchema = new mongoose.Schema({
    wishlist_id: {
        type: String,
        default: uuidv4,
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    items: [
        {
        medication_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Medication",
            required: true
        },
        inventory_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicationInventory",
            default: null // optional, if tied to a specific stock batch
        },
        added_at: {
            type: Date,
            default: Date.now
        }
        }
    ],

    created_at: {
        type: Date,
        default: Date.now
    },

    updated_at: {
        type: Date,
        default: Date.now
    }
}, { timestamps: false });

wishlistSchema.pre("save", function() {
  this.updated_at = Date.now();
});

const Wishlist = mongoose.model("Wishlist", wishlistSchema);
export default Wishlist;
