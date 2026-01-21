import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        maxlength: 255,
        required: true,
        unique: true
    },

    phone_number: {
        type: String,
        maxlength: 20,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true,
        minlength: 8
    },

    is_email_verified:{
        type: Boolean,
        default: false
    },

    is_phone_verified: {
        type: Boolean,
        default: false
    },

    account_status: {
        type: String,
        enum: [
            "active", 
            "suspended", 
            "deactivated", 
            "pending_verification"
        ],
        default: "pending_verification"
    },

    profile_completed: {
        type: Boolean,
        default: false
    },

    onboarding_step: {
        type: String,
        default: "0"
    }

}, {timestamps: true})

//remove password from json body
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        return ret;
    }
});

const User = mongoose.model("User", userSchema)

export default User
