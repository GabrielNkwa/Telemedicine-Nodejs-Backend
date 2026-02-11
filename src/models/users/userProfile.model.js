import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const userProfileSchema = new mongoose.Schema({
    profile_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        unique: true,
        required: true
    },

    first_name: {
        type: String,
        maxlength: 100,
        required: true
    },

    last_name: {
        type: String,
        maxlength: 100,
        required: true
    },

    middle_name: {
        type: String,
        maxlength: 100,
        default: null
    },

    date_of_birth: {
        type: Date,
        default: null
    },

    gender: {
        type: String,
        enum: ["male", "female", "other", "prefer_not_to_say"],
        default: null
    },

    profile_photo_url: {
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    bio: {
        type: String,
        default: null
    },

    location_country: {
        type: String,
        maxlength: 100,
        default: null,
        index: true
    },

    location_state: {
        type: String,
        maxlength: 100,
        default: null
    },

    location_city: {
        type: String,
        maxlength: 100,
        default: null,
        index: true
    },

    location_address: {
        type: String,
        default: null
    },

    postal_code: {
        type: String,
        maxlength: 20,
        default: null
    },

    preferred_language: {
        type: String,
        maxlength: 10,
        default: "en"
    },

    timezone: {
        type: String,
        maxlength: 50,
        default: "UTC"
    },

    created_at: {
        type: Date,
        default: Date.now
    },

    updated_at: {
        type: Date,
        default: Date.now
    }

}, { timestamps: false }); // explicit created_at & updated_at fields

// Middleware to auto-update `updated_at`
userProfileSchema.pre("save", function() {
    this.updated_at = Date.now();
});

userProfileSchema.set("toJSON", {
    transform: (doc, ret) => {
        if (ret.profile_photo_url) {
            delete ret.profile_photo_url.publicId;
        }
        return ret;
    }
})

const UserProfile = mongoose.model("UserProfile", userProfileSchema);

export default UserProfile;
