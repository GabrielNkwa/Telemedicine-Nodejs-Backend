import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { sendEmail } from "../../utils/email.js";
import User from "../../models/users/user.model.js";
import { redisClient } from "../../config/redis.js"
import checkAndIncrementLimit from "../../helpers/rateLimit.helpers.js";
import OneTimeCode from "../../models/auth/oneTimeCode.model.js";

const OTP_TTL_SECONDS = 60 * 10;
const RESEND_TTL_SECONDS = 60 * 60 * 24;

const sendEmailVerificationOtp = async (email, otp) => {
  const templatePath = path.resolve("src/mails/verifyEmail.html");
  let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
  const userName = email.split("@")[0] || "there";

  EmailHtmlTemplate = EmailHtmlTemplate.replace("{{otpCode}}", otp);
  EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

  await sendEmail({
    to: email,
    subject: "Verify your Email",
    html: EmailHtmlTemplate
  });
};

// Verify email using token stored in Redis
export const verifyEmail = async (request, reply) => {
  try {
    const { token } = request.query;
    if (!token) return reply.code(400).send({ error: "Token required" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user_id);

    if (!user) return reply.code(404).send({ error: "User not found" });
    if (user.account_status === "active") {
      return reply.code(200).send({ message: "Account already verified" });
    }

    // Check Redis for stored token
    const storedToken = await redisClient.get(`verify_token:${user._id}`);
    if (!storedToken || storedToken !== token) {
      return reply.code(400).send({ error: "Token already used or invalid" });
    }

    // Activate account
    user.account_status = "active";
    user.is_email_verified = true;
    await user.save();

    // Delete token from Redis
    await redisClient.del(`verify_token:${user._id}`);

    reply.code(200).send({ 
      success: true,
      message: "Email verified successfully" 
    });

  } catch (err) {
    console.error(err);
    reply.code(400).send({ error: "Invalid or expired token" });
  }
};

export const verifyEmailOtp = async (request, reply) => {
  try {
    const { email, otp } = request.body;
    if (!email || !otp) {
      return reply.code(400).send({ error: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.account_status === "active" && user.is_email_verified === true) {
      return reply.code(200).send({
        success: true,
        message: "Account already verified"
      });
    }

    let storedOtpHash = null;
    try {
      storedOtpHash = await redisClient.get(`email_verify_otp:${user._id}`);
    } catch (redisErr) {
      request.log.warn({ err: redisErr }, "Redis unavailable for email OTP verification, falling back to Mongo");
    }

    if (!storedOtpHash) {
      const doc = await OneTimeCode.findOne({
        user_id: user._id,
        purpose: "email_verify",
        kind: "otp",
        expires_at: { $gt: new Date() }
      }).sort({ created_at: -1 });
      storedOtpHash = doc?.otp_hash || null;
    }

    if (!storedOtpHash) {
      return reply.code(400).send({ error: "No OTP request found or OTP expired" });
    }

    const otpValid = await request.server.bcrypt.compare(otp, storedOtpHash);
    if (!otpValid) {
      return reply.code(400).send({ error: "Invalid OTP" });
    }

    user.account_status = "active";
    user.is_email_verified = true;
    await user.save();

    try {
      await redisClient.del(`email_verify_otp:${user._id}`);
      await redisClient.del(`verify_token:${user._id}`);
    } catch (redisErr) {
      request.log.warn({ err: redisErr }, "Failed to clear email verification keys from Redis");
    }
    try {
      await OneTimeCode.deleteOne({ user_id: user._id, purpose: "email_verify", kind: "otp" });
    } catch {}

    reply.code(200).send({
      success: true,
      message: "Email verified successfully"
    });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// Check email verification status by email address
export const checkVerificationStatus = async (request, reply) => {
  try {
    const { email } = request.query;
    if (!email) {
      return reply.code(400).send({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    reply.code(200).send({ 
      verified: user.account_status === "active" && user.is_email_verified === true,
      account_status: user.account_status,
      is_email_verified: user.is_email_verified
    });

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// Resend verification email with rate limit (2 per 24h)
export const resendVerificationEmail = async (request, reply) => {
  try {
    const { email } = request.body;
    if (!email) {
      return reply.code(400).send({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.account_status === "active") {
      return reply.code(400).send({ error: "User already verified" });
    }

    // Redis key for rate limiting
    const rateLimitKey = `verify_resend_count:${user._id}`;
    
    let newCount = null;
    try {
      newCount = await checkAndIncrementLimit(rateLimitKey, 2, RESEND_TTL_SECONDS);
    } catch (redisErr) {
      newCount = null;
    }

    if (newCount === -1) {
      return reply.code(429).send({ error: "You have reached the maximum resend attempts. Try again after 24 hours." });
    }

    if (newCount === null) {
      const counterExpiresAt = new Date(Date.now() + RESEND_TTL_SECONDS * 1000);
      const existing = await OneTimeCode.findOne({
        user_id: user._id,
        purpose: "email_verify",
        kind: "resend_counter",
        expires_at: { $gt: new Date() }
      });

      if ((existing?.count ?? 0) >= 2) {
        return reply.code(429).send({ error: "You have reached the maximum resend attempts. Try again after 24 hours." });
      }

      const updated = await OneTimeCode.findOneAndUpdate(
        { user_id: user._id, purpose: "email_verify", kind: "resend_counter" },
        { $setOnInsert: { expires_at: counterExpiresAt, created_at: new Date() }, $inc: { count: 1 } },
        { upsert: true, new: true }
      );
      newCount = updated?.count ?? 1;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await request.server.bcrypt.hash(otp, 10);

    try {
      await redisClient.set(`email_verify_otp:${user._id}`, hashedOtp, "EX", OTP_TTL_SECONDS);
      try {
        await OneTimeCode.deleteOne({ user_id: user._id, purpose: "email_verify", kind: "otp" });
      } catch {}
    } catch (redisErr) {
      const otpExpiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);
      await OneTimeCode.findOneAndUpdate(
        { user_id: user._id, purpose: "email_verify", kind: "otp" },
        { $set: { otp_hash: hashedOtp, expires_at: otpExpiresAt, created_at: new Date() } },
        { upsert: true }
      );
    }
    await sendEmailVerificationOtp(user.email, otp);

    reply.code(200).send({ 
      message: "Verification code resent successfully",
      remainingAttempts: 2 - newCount
    });

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};
