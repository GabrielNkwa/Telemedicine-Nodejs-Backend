import mongoose from "mongoose";

const contactUsSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [2, "Name must be at least 2 characters"],
        maxlength: [100, "Name must not exceed 100 characters"]
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"]
    },

    phone: {
        type: String,
        required: [true, "Phone number is required"],
        trim: true,
        match: [/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, "Please provide a valid phone number"]
    },

    subject: {
        type: String,
        required: [true, "Subject is required"],
        trim: true,
        minlength: [5, "Subject must be at least 5 characters"],
        maxlength: [200, "Subject must not exceed 200 characters"],
        enum: {
            values: [
            "general_inquiry",
            "billing_issue",
            "technical_support",
            "account_verification",
            "feature_request",
            "bug_report",
            "partnership",
            "other"
            ],
            message: "Subject must be one of the predefined categories"
        }
    },

    message: {
        type: String,
        required: [true, "Message is required"],
        trim: true,
        minlength: [10, "Message must be at least 10 characters"],
        maxlength: [5000, "Message must not exceed 5000 characters"]
    },

    attachment: {
        url: {
            type: String,
            default: null
        },
        publicId: {
            type: String,
            default: null
        }
    },

    status: {
        type: String,
        enum: {
            values: ["pending", "in_progress", "resolved", "closed"],
            message: "Status must be one of: pending, in_progress, resolved, closed"
        },
        default: "pending"
    },

    priority: {
        type: String,
        enum: {
            values: ["low", "medium", "high", "urgent"],
            message: "Priority must be one of: low, medium, high, urgent"
        },
        default: "medium"
    },

    user_id: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        default: null
    },

    assigned_to: {
        type: mongoose.Schema.ObjectId,
        ref: "AdminProfile",
        default: null
    },

    response: [
        {
            message: {
            type: String,
            default: null
            },
            responded_at: {
            type: Date,
            default: null
            }
        }
    ],

    resolution_notes: {
        type: String,
        default: null
    },

    resolved_at: {
        type: Date,
        default: null
    },

    metadata: {
      user_agent: String,
      ip_address: String,
      referrer: String
    }
}, { timestamps: true });

// Index for faster queries
contactUsSchema.index({ status: 1, priority: 1, createdAt: -1 });
contactUsSchema.index({ email: 1 });
contactUsSchema.index({ user_id: 1 });

const ContactUs = mongoose.model("ContactUs", contactUsSchema);

export default ContactUs;
