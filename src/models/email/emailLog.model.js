// models/emailLog.model.js
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const emailLogSchema = new mongoose.Schema({
    email_id: {
        type: String,
        default: uuidv4,
        unique: true,
        index: true,
        required: true
    },

    sender_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    subject: { 
        type: String, 
        required: true 
    },

    roleType: { 
        type: String, 
        enum: [
            "all",
            "patient",
            "doctor",
            "nurse",
            "pharmacist",
            "admin",
            "social_worker",
            "counselor",
            "lab_technician",
            "care_coordinator",
            "community_health_worker"
        ], 
        default: null 
    },

    adminLevel: { 
        type: String, 
        enum: ["super_admin", "org_admin", "support_staff", "moderator"], 
        default: null 
    },

    recipients: [{ 
        type: String,
        match: [/^\S+@\S+\.\S+$/, "Invalid email format"]
    }], // store email addresses
    
    templateData: { type: Object },

    image_url: { 
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    created_at: { type: Date, default: Date.now }
});

const EmailLog = mongoose.model("EmailLog", emailLogSchema);
export default EmailLog;
