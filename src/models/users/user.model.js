import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const userSchema = new mongoose.Schema({
    user_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    email: {
        type: String,
        maxlength: 255,
        required: true,
        unique: true,
        index: true
    },

    phone_number: {
        type: String,
        maxlength: 20,
        index: true,
        default: null
    },
    
    password_hash: {
        type: String,
        maxlength: 255,
        required: true
    },

    is_email_verified: {
        type: Boolean,
        default: false
    },

    is_phone_verified: {
        type: Boolean,
        default: false
    },

    account_status: {
        type: String,
        enum: ["active", "suspended", "deactivated", "pending_verification"],
        required: true,
        index: true,
        default: "pending_verification"
    },

    auth_provider: { 
        type: String, 
        enum: ["local", "google", "apple"], 
        default: "local", 
        required: true, 
        index: true 
    }, 
    
    googleId: { 
        type: String, 
        unique: true, 
        sparse: true, // allows null values but enforces uniqueness when present 
        index: true 
    },

    created_at: {
        type: Date,
        default: Date.now,
        index: true
    },

    updated_at: {
        type: Date,
        default: Date.now
    },

    last_login_at: {
        type: Date,
        default: null
    },

    profile_completed: {
        type: Boolean,
        default: false
    },

    login_history: {
        type: [{
            ip: String,
            user_agent: String,
            logged_in_at: Date
        }],
        // select: false
    }

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
userSchema.pre("save", function() {
    this.updated_at = Date.now();
});

// In your User schema file
userSchema.virtual("profile", {
    ref: "UserProfile",
    localField: "_id",        
    foreignField: "user_id",  
    justOne: true             
});

// Remove sensitive fields from JSON output
userSchema.set("toJSON", {
    virtuals: true,
    transform: (doc, ret) => {
        delete ret.password_hash;
        delete ret.googleId;
        delete ret.auth_provider;
        delete ret.login_history;
        return ret;
    }
});

userSchema.set("toObject", { virtuals: true });

const User = mongoose.model("User", userSchema);

export default User;
