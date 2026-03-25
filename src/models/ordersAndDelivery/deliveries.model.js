import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const deliverySchema = new mongoose.Schema({
    delivery_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    order_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order", // foreign key reference to Order model
        unique: true,
        required: true,
        index: true
    },

    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // or "Patient" depending on your model
        required: true,
        index: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // or "Pharmacy" depending on your model
        required: true,
        index: true
    },

    courier_service: {
        type: String,
        maxlength: 200,
        default: null,
        index: true
    },

    courier_name: {
        type: String,
        maxlength: 200,
        default: null
    },

    courier_phone: {
        type: String,
        maxlength: 20,
        default: null
    },

    vehicle_type: {
        type: String,
        enum: [
            "bike", 
            "motorcycle", 
            "car", 
            "van", 
            "on_foot"
        ],
        default: null
    },

    vehicle_number: {
        type: String,
        maxlength: 50,
        default: null
    },

    pickup_time: {
        type: Date,
        default: null
    },

    delivery_time: {
        type: Date,
        default: null
    },

    delivery_status: {
        type: String,
        enum: [
            "assigned", 
            "picked_up", 
            "in_transit", 
            "arrived", 
            "delivered", 
            "failed", 
            "returned"
        ],
        required: true,
        index: true
    },

    current_location: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], default: [0, 0] }
    },

    delivery_proof_photo_url: {
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    recipient_signature_url: {
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    delivery_notes: {
        type: String,
        default: null
    },

    failed_reason: {
        type: String,
        default: null
    }

}, { timestamps: true }); 

// Geospatial index for current location
deliverySchema.index({ current_location: "2dsphere" });

const Delivery = mongoose.model("Delivery", deliverySchema);

export default Delivery;
