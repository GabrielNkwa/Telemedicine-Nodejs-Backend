import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const organizationSchema = new mongoose.Schema({
    organization_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    organization_name: {
        type: String,
        maxlength: 255,
        unique: true,
        required: true
    },

    organization_type: {
        type: String,
        enum: [
            "hospital",
            "clinic",
            "pharmacy",
            "health_system",
            "insurance_company",
            "lab",
            "imaging_center",
            "home_health",
            "mental_health_facility"
        ],
        required: true,
        index: true
    },

    // parent_organization_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "Organization",
    //     default: null,
    //     index: true
    // },

    registration_number: {
        type: String,
        maxlength: 100,
        unique: true,
        required: true
    },

    tax_id: {
        type: String,
        maxlength: 100,
        default: null
    },

    email: {
        type: String,
        maxlength: 255,
        required: true
    },

    phone_number: {
        type: String,
        maxlength: 20,
        required: true
    },

    website_url: {
        type: String,
        default: null
    },

    logo_url: {
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    description: {
        type: String,
        default: null
    },

    location_address: {
        type: String,
        required: true
    },

    location_city: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    location_state: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    location_country: {
        type: String,
        maxlength: 100,
        required: true,
        index: true
    },

    postal_code: {
        type: String,
        maxlength: 20,
        required: true
    },

    coordinates_lat: {
        type: Number, // DECIMAL(10,8) equivalent
        default: null
    },

    coordinates_lng: {
        type: Number, // DECIMAL(11,8) equivalent
        default: null
    },

    operating_hours: {
        type: [String], // structured JSON simplified as array
        default: []
    },

    is_verified: {
        type: Boolean,
        default: false,
        index: true
    },

    verified_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    verified_at: {
        type: Date,
        default: null
    },

    // subscription_tier_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "SubscriptionTier",
    //     required: true
    // },

    // subscription_status: {
    //     type: String,
    //     enum: ["active", "trial", "suspended", "cancelled"],
    //     required: true,
    //     index: true
    // },

    // subscription_start_date: {
    //     type: Date,
    //     default: null
    // },

    // subscription_end_date: {
    //     type: Date,
    //     default: null
    // },

    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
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
organizationSchema.pre("save", function() {
    this.updated_at = Date.now();
});


// Geospatial index for coordinates
organizationSchema.index({ coordinates_lat: 1, coordinates_lng: 1 });

organizationSchema.set("toJSON", {
    transform: (doc, ret) => {
        if (ret.logo_url) {
            delete ret.logo_url.publicId;
        }
        return ret;
    }
})

const Organization = mongoose.model("Organization", organizationSchema);

export default Organization;
