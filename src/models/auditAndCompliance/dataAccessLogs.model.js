import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const dataAccessLogSchema = new mongoose.Schema({
    access_log_id: {
        type: String,
        default: uuidv4,   // auto-generate UUID
        unique: true,
        index: true,
        required: true
    },

    accessed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // foreign key reference to User model
        required: true,
        index: true
    },

    user_agent: { 
        type: String,
        required: true
    },

    accessed_url: {
        type: String,
        required: true
    },

    access_method: {
        type: String,
        enum: ["GET", "POST", "PUT", "DELETE", "PATCH"],
        required: true,
        index: true
    },

    ip_address: {
        type: String,
        maxlength: 45,
        required: true
    },

    success: {
        type: Boolean,
        default: true
    },

    failure_reason: {
        type: String,
        default: null
    }

    // session_id: {
    //     type: String,
    //     maxlength: 100,
    //     required: true
    // },

    // data_type: {
    //     type: String,
    //     maxlength: 100,
    //     required: true,
    //     index: true
    // },

    // patient_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "User", // foreign key reference to User model
    //     required: true,
    //     index: true
    // },

    // allowed_user_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "User", // foreign key reference to User model
    //     required: true,
    //     index: true
    // },

    // record_id: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     required: true
    // },

    // access_reason: {
    //     type: String,
    //     default: null
    // },

}, { timestamps: true }); // explicit access_timestamp field


const DataAccessLog = mongoose.model("DataAccessLog", dataAccessLogSchema);

export default DataAccessLog;
