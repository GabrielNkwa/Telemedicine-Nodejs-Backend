import mongoose from "mongoose";

const feeHistorySchema = new mongoose.Schema({
    old_value: {
        type: Number,
        required: true
    },

    new_value: {
        type: Number,
        required: true
    },

    changed_at: {
        type: Date,
        default: Date.now,
        required: true
    },

    changed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // who updated the fee
        default: null
    },
    
    reason: {
        type: String,
        maxlength: 255,
        default: null
    }
}, { _id: false });

const platformFeeSchema = new mongoose.Schema({
    current_fee_percentage: {
        type: Number,
        required: true,
        default: 10 // e.g., 10%
    },

    effective_from: {
        type: Date,
        default: Date.now
    },

    history: [feeHistorySchema],

}, { timestamps: true });

// Transform output to hide private fields
platformFeeSchema.set("toJSON", {
    transform: (doc, ret) => {
        // Remove sensitive fields from history
        if (ret.history && Array.isArray(ret.history)) {
            ret.history = ret.history.map(entry => {
                const { changed_by, reason, ...publicFields } = entry;
                return publicFields;
            });
        }
        return ret;
    }
});

const PlatformFee = mongoose.model("PlatformFee", platformFeeSchema);

export default PlatformFee;
