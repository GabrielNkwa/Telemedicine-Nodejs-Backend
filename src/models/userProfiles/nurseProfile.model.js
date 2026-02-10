import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const nurseProfileSchema = new mongoose.Schema({
    nurse_profile_id: {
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

    license_number: {
        type: String,
        maxlength: 100,
        unique: true,
        required: true
    },

    license_type: {
        type: String,
        enum: ["RN", "LPN", "NP", "CNS", "CRNA", "CNM"],
        required: true,
        index: true
    },

    license_expiry_date: {
        type: Date,
        required: true
    },

    specializations: {
        type: [String],
        default: []
    },

    years_of_experience: {
        type: Number,
        required: true
    },

    certifications: {
        type: [String],
        default: []
    },

    works_under_doctor_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DoctorProfile",
        default: null,
        index: true
    },

    credentials_verified: {
        type: Boolean,
        default: false
    },

    verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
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
nurseProfileSchema.pre("save", function() {
    this.updated_at = Date.now();
});

nurseProfileSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.license_number;
        delete ret.license_type;
        delete ret.license_expiry_date;
        delete ret.credentials_verified;
        delete ret.verified_by;
        return ret;
    }
})

const NurseProfile = mongoose.model("NurseProfile", nurseProfileSchema);

export default NurseProfile;
