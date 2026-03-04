import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const patientInsuranceSchema = new mongoose.Schema({
    patient_insurance_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    patient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PatientProfile", // foreign key reference to PatientProfile model
        required: true,
        index: true
    },

    insurance_provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "InsuranceProvider", // foreign key reference to InsuranceProvider model
        required: true,
        index: true
    },

    policy_holder_name: {
        type: String,
        maxlength: 255,
        required: true
    },

    policy_holder_relationship: {
        type: String,
        enum: ["self", "spouse", "parent", "child", "other"],
        required: true
    },

    policy_number: {
        type: String,
        maxlength: 100,
        required: true
    },

    group_number: {
        type: String,
        maxlength: 100,
        default: null
    },

    policy_start_date: {
        type: Date,
        required: true
    },

    policy_end_date: {
        type: Date,
        default: null
    },

    is_primary: {
        type: Boolean,
        default: true,
        index: true
    },

    copay_amount: {
        type: Number,
        default: null
    },

    deductible_amount: {
        type: Number,
        default: null
    },

    deductible_met_amount: {
        type: Number,
        default: 0.00
    },

    out_of_pocket_max: {
        type: Number,
        default: null
    },

    out_of_pocket_spent: {
        type: Number,
        default: 0.00
    },

    coverage_details: {
        type: Object,
        default: {}
    },

    insurance_card_front_url: {
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    insurance_card_back_url: {
        url: { 
            type: String, 
            default: "", 
        }, 
        publicId: { 
            type: String, 
            default: "",  
        }
    },

    is_verified: {
        type: Boolean,
        default: false,
        index: true
    },

    verified_at: {
        type: Date,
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
patientInsuranceSchema.pre("save", function() {
    this.updated_at = Date.now();
});


const PatientInsurance = mongoose.model("PatientInsurance", patientInsuranceSchema);

export default PatientInsurance;
