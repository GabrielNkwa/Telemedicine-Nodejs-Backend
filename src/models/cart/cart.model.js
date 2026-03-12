import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const cartSchema = new mongoose.Schema({
    cart_id: {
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
        inventory_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicationInventory",
            required: true
        },
        medication_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Medication",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        unit_price: {
            type: Number,
            required: true
        },
        added_at: {
            type: Date,
            default: Date.now
        }
        }
    ],

    status: {
        type: String,
        enum: ["active", "checked_out", "abandoned"],
        default: "active"
    },

    created_at: {
        type: Date,
        default: Date.now
    },

    updated_at: {
        type: Date,
        default: Date.now
    }
}, { timestamps: false });

cartSchema.pre("save", function() {
    this.updated_at = Date.now();
});

const Cart = mongoose.model("Cart", cartSchema);
export default Cart;
