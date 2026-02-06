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
        enum: ["bike", "motorcycle", "car", "van", "on_foot"],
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
        enum: ["assigned", "picked_up", "in_transit", "arrived", "delivered", "failed", "returned"],
        required: true,
        index: true
    },

    current_location_lat: {
        type: Number, // DECIMAL(10,8) equivalent
        default: null
    },

    current_location_lng: {
        type: Number, // DECIMAL(11,8) equivalent
        default: null
    },

    delivery_proof_photo_url: {
        type: String,
        default: null
    },

    recipient_signature_url: {
        type: String,
        default: null
    },

    delivery_notes: {
        type: String,
        default: null
    },

    failed_reason: {
        type: String,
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
deliverySchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
deliverySchema.index({ order_id: 1 }, { unique: true });
deliverySchema.index({ delivery_status: 1 });
deliverySchema.index({ courier_service: 1 });

// Geospatial index for current location
deliverySchema.index({ current_location_lat: 1, current_location_lng: 1 });

const Delivery = mongoose.model("Delivery", deliverySchema);

export default Delivery;
