import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const organizationDepartmentSchema = new mongoose.Schema({
    department_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    organization_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization", // foreign key reference to Organization model
        required: true,
        index: true
    },

    department_name: {
        type: String,
        maxlength: 200,
        required: true
    },

    department_type: {
        type: String,
        enum: [
            "emergency",
            "cardiology",
            "orthopedics",
            "pharmacy",
            "administration",
            "radiology",
            "laboratory"
        ],
        required: true,
        index: true
    },

    head_of_department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        default: null,
        index: true
    },

    location_within_facility: {
        type: String,
        default: null
    },

    contact_phone: {
        type: String,
        maxlength: 20,
        default: null
    },

    contact_email: {
        type: String,
        maxlength: 255,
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
organizationDepartmentSchema.pre("save", function(next) {
    this.updated_at = Date.now();
    next();
});

// Indexes
organizationDepartmentSchema.index({ organization_id: 1 });
organizationDepartmentSchema.index({ department_type: 1 });
organizationDepartmentSchema.index({ head_of_department: 1 });

const OrganizationDepartment = mongoose.model("OrganizationDepartment", organizationDepartmentSchema);

export default OrganizationDepartment;
