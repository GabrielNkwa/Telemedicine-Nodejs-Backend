import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const orderSchema = new mongoose.Schema({
    order_id: { 
        type: String, 
        default: uuidv4, 
        unique: true, 
        index: true, 
        required: true 
    },

    order_number: { 
        type: String, 
        maxlength: 50, 
        unique: true, 
        required: true, 
        index: true 
    },

    customer_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true, 
        index: true 
    },

    // unified totals
    subtotal: { 
        type: Number, 
        required: true 
    },

    delivery_fee: { 
        type: Number, 
        default: 0.00 
    },

    tax: { 
        type: Number, 
        default: 0.00 
    },

    discount: { 
        type: Number, 
        default: 0.00 
    },

    total_amount: { 
        type: Number, 
        required: true 
    },

    payment_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Payment", 
        required: true 
    },

    payment_status: { 
        type: String, 
        enum: ["pending", "paid", "refunded"], 
        required: true 
    },

    // order type (delivery or pickup)
    order_type: { 
        type: String, 
        enum: ["delivery", "pickup"], 
        required: true 
    },

    // delivery method (doorstep or pickup station)
    delivery_method: { 
        type: String, 
        enum: ["doorstep", "pickup_station"], 
        required: true 
    },

    // structured delivery address
    delivery_address: {
        street: { 
            type: String, 
            required: true 
        },
        city: { 
            type: String, 
            required: true 
        },
        state: { 
            type: String, 
            required: true 
        },
        country: { 
            type: String, 
            required: true 
        },
        postal_code: { 
            type: String, 
            required: true 
        }
    },

    // vendor breakdown
    vendors: [{
        organization_id: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "Organization", 
            required: true 
        },
        subtotal: { 
            type: Number, 
            required: true 
        },
        platform_fee: { 
            type: Number, 
            required: true 
        },
        vendor_payout: { 
            type: Number, 
            required: true 
        },
        delivery_fee: {
            type: Number,
            default: 0
        },
        delivery_status: { 
            type: String, 
            enum: ["pending","ready_for_pickup","out_for_delivery","delivered","cancelled"], 
            default: "pending" 
        }
    }]
}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);

export default Order;
