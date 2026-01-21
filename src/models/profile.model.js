import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    first_name: {
        type: String,
        maxlength: 100,
        required: true
    },

    last_name :{
        type: String,
        maxlength: 100,
        required: true
    },

    middle_name: {
        type: String,
        maxlength: 100,
        default: ""
    },

    date_of_birth: {
        type: Date,
        required: true,
    },

    gender: {
        type: String,
        enum: [
            "male", 
            "female", 
            "prefer_not_to_say"
        ],
        required: true
    },

    profile_photo: {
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
        default: ""
    },

    country: {
        type: String,
        maxlength: 100,
        required: true
    },

    state: {
        type: String,
        maxlength: 100,
        required: true
    },

    city: {
        type: String,
        maxlength: 100,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    postal_code: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20
    },

    preferred_language: {
        type: String,
        maxlength: 10,
        default: "en"
    },

    time_zone: {
        type: String,
        required: true,
        maxlength: 50,
        default: "UTC"
    }

}, {timestamps: true})

const Profile = mongoose.model("Profile", userProfileSchema)

export default Profile
