import twilio from "twilio"
// import jwt from "jsonwebtoken";
import User from "../../models/users/user.model.js";

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;
const TWILIO_VERIFY_SERVICE = process.env.TWILIO_VERIFY_SERVICE;

const accountSid = TWILIO_ACCOUNT_SID;
const authToken = TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

export const submitPhoneNumber = async (request, reply) => {
  try {
    const { phone_number } = request.body;
    const userId = request.user._id;

    if (!phone_number) {
      return reply.code(400).send({ error: "Phone number required" });
    }

    // Check if another user already has this phone number
    const existingUser = await User.findOne({ phone_number });
    if (existingUser && !existingUser._id.equals(userId)) {
      return reply.code(409).send({ error: "A user with this phone number already exists." });
    }

    // Update the logged-in user
    const user = await User.findById(userId);
    if (!user) {
      return reply.code(404).send({ error: "User not found." });
    }

    user.phone_number = phone_number;
    user.is_phone_verified = false; // reset verification status
    await user.save();

    reply.code(201).send({ message: "Phone number added successfully." });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const updatePhoneNumber = async (request, reply) => {
  try {
    const { phone_number } = request.body;
    const userId = request.user._id;

    if (!phone_number) {
      return reply.code(400).send({ error: "Phone number required" });
    }

    // Check if another user already has this phone number
    const existingUser = await User.findOne({ phone_number });
    if (existingUser && !existingUser._id.equals(userId)) {
      return reply.code(409).send({ error: "Phone number already in use by another account." });
    }

    // Update current user
    const user = await User.findById(userId);
    if (!user) {
      return reply.code(404).send({ error: "User not found." });
    }

    user.phone_number = phone_number;
    user.is_phone_verified = false;
    await user.save();

    reply.code(200).send({ message: "Phone number updated successfully." });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// Start phone verification (send OTP via SMS)
export const verifyPhoneNumber = async (request, reply) => {
  try {
    const { phone_number } = request.body;
    const user = request.user;

    if (!phone_number) {
      return reply.code(400).send({ error: "Phone number required" });
    }

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.is_email_verified === false) {
      return reply.code(400).send({ 
        error: "Verify your email address" 
      });
    }

    // Ask Twilio Verify to send an SMS OTP
    const verification = await client.verify.v2.services(TWILIO_VERIFY_SERVICE)
      .verifications
      .create({ to: phone_number, channel: "sms" });

    reply.code(200).send({ message: "Verification code sent", sid: verification.sid });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// Confirm phone verification (check OTP)
export const confirmPhoneVerification = async (request, reply) => {
  try {
    const { code } = request.body;

    const user = request.user;
    const phone_number = user.phone_number;

    if (!code) {
      return reply.code(400).send({ error: "OTP code required" });
    }

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.is_email_verified === false) {
      return reply.code(400).send({ 
        error: "Verify your email address" 
      });
    }

    // Ask Twilio Verify to check the code
    const check = await client.verify.v2.services(TWILIO_VERIFY_SERVICE)
      .verificationChecks
      .create({ to: phone_number, code });

    if (check.status !== "approved") {
      return reply.code(400).send({ error: "Invalid or expired code" });
    }

    // Mark phone as verified in DB
    user.is_phone_verified = true;
    await user.save();

    reply.code(200).send({ message: "Phone number verified successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};
