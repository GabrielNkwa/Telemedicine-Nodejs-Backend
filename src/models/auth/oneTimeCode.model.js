import mongoose from "mongoose";

const oneTimeCodeSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  purpose: {
    type: String,
    required: true,
    index: true
  },
  kind: {
    type: String,
    required: true,
    enum: ["otp", "resend_counter"],
    index: true
  },
  otp_hash: {
    type: String,
    default: null
  },
  count: {
    type: Number,
    default: 0
  },
  expires_at: {
    type: Date,
    required: true,
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, { timestamps: false });

oneTimeCodeSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });
oneTimeCodeSchema.index({ user_id: 1, purpose: 1, kind: 1 }, { unique: true });

const OneTimeCode = mongoose.model("OneTimeCode", oneTimeCodeSchema);

export default OneTimeCode;
