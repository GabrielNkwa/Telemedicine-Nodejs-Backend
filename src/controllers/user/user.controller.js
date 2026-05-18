import User from '../../models/users/user.model.js';
import jwt from "jsonwebtoken"
import { sendEmail } from '../../utils/email.js';
import fs from "fs"; 
import path from "path";
import { redisClient } from "../../config/redis.js"
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"
import OneTimeCode from "../../models/auth/oneTimeCode.model.js";

const OTP_TTL_SECONDS = 60 * 10;
const RESEND_TTL_SECONDS = 60 * 60 * 24;

export const getUsers = async (request, reply) => {
  const users = await User.find()
  reply.code(200).send({ 
    success: true,
    data: users
  });
}

export const getUserById = async (request, reply) => {
  try {
    const userId = request.user._id;
    const user = await User.findById(userId).select('-password_hash');

    if (!user) {
      return reply.code(404).send({ 
        success: false,
        message: "User not found"
      });
    }
    return user;
  } catch (err) {
    console.error(err);
    reply.code(500).send({
      success: false,
      message: "Internal Server Error"
    });
  }
};

export const register = async (request, reply) => {
  try {
    const { email, password } = request.body;

    console.log('[Register] Received request with:', { email, passwordLength: password?.length });

    if (!email || !password) {
      console.log('[Register] Missing required fields:', { hasEmail: !!email, hasPassword: !!password });
      return reply.code(400).send({ error: "Email and password required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('[Register] Invalid email format:', email);
      return reply.code(400).send({ error: "Invalid email format" });
    }

    // Validate password length
    if (password.length < 8) {
      console.log('[Register] Password too short:', password.length);
      return reply.code(400).send({ error: "Password must be at least 8 characters" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('[Register] User already exists:', email);
      return reply.code(409).send({ error: "User already exists" });
    }

    const password_hash = await request.server.bcrypt.hash(password);

    // Capture initial device info
    const ip = request.ip || request.headers['x-real-ip'];
    const userAgent = request.headers['user-agent'];

    const user = await User.create({
      email,
      password_hash,
      auth_provider: "local",
      account_status: "pending_verification",
      login_history: [{
        ip,
        user_agent: userAgent,
        logged_in_at: new Date()
      }]
    });

    console.log('[Register] User created:', { userId: user._id, email });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await request.server.bcrypt.hash(otp, 10);

    const otpExpiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);
    try {
      await redisClient.set(`email_verify_otp:${user._id}`, hashedOtp, "EX", OTP_TTL_SECONDS);
      console.log('[Register] Email verification OTP saved to Redis:', user._id);
      try {
        await OneTimeCode.deleteOne({ user_id: user._id, purpose: "email_verify", kind: "otp" });
      } catch {}
    } catch (redisErr) {
      console.warn('[Register] Redis unavailable, storing email verification OTP in Mongo:', redisErr.message);
      await OneTimeCode.findOneAndUpdate(
        { user_id: user._id, purpose: "email_verify", kind: "otp" },
        { $set: { otp_hash: hashedOtp, expires_at: otpExpiresAt, created_at: new Date() } },
        { upsert: true }
      );
    }

    try {
      // Load HTML template
      const templatePath = path.resolve("src/mails/verifyEmail.html");
      let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");

      const userName = email.split("@")[0] || "there";
      EmailHtmlTemplate = EmailHtmlTemplate.replace("{{otpCode}}", otp);
      EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

      // Send email
      await sendEmail({ 
        to: user.email, 
        subject: "Verify your Email", 
        html: EmailHtmlTemplate
      });

      console.log('[Register] Verification email sent to:', email);
    } catch (emailErr) {
      console.error('[Register] Email sending failed:', emailErr.message);
      console.error('[Register] Email config - HOST:', process.env.EMAIL_HOST, 'SERVICE:', process.env.EMAIL_SERVICE);
    }

    reply.code(201).send({ message: "User registered. Please check your email for your 6-digit verification code." });
  } catch (err) {
    console.error('[Register] Error:', err.message, err.stack);
    console.error('[Register] Error details:', {
      errorType: err.constructor.name,
      code: err.code,
      path: err.path,
      syscall: err.syscall
    });
    reply.code(500).send({ error: 'Internal Server Error', details: err.message });
  }
};

export const login = async (request, reply) => {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password required' });
    }

    const user = await User.findOne({ email }).populate("profile");
    if (!user) return reply.code(400).send({ error: 'Invalid credentials' });

    if (user.is_email_verified === false) {
      return reply.code(400).send({ error: "Verify your email address in order to login" });
    }

    if (user.account_status !== 'active') {
      return reply.code(403).send({ error: 'Account not active' });
    }

    // Validate password
    const valid = await request.server.bcrypt.compare(password, user.password_hash);
    if (!valid) return reply.code(400).send({ error: 'Invalid credentials' });

    // 🔍 Check Redis for existing session token (optional if Redis is unavailable)
    const cacheKey = `session:${user._id}`;
    try {
      const existingToken = await redisClient.get(cacheKey);
      if (existingToken) {
        try {
          jwt.verify(existingToken, process.env.JWT_SECRET);
          return reply.code(403).send({ error: "User already has an active session" });
        } catch (err) {
          await redisClient.del(cacheKey); // expired token cleanup
        }
      }
    } catch (redisErr) {
      // Redis unavailable - continue without session check
      request.log.warn("Redis unavailable for session check");
    }

    // Capture current device info
    const ip = request.ip || request.headers['x-real-ip'];
    const userAgent = request.headers['user-agent'];

    const deviceCount = user.login_history.filter(
      entry => entry.ip === ip && entry.user_agent === userAgent
    ).length;

    if (deviceCount === 0) {
      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Hash OTP before saving to Redis (optional but safer)
      const hashedOtp = await request.server.bcrypt.hash(otp, 10);

      const otpExpiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);
      try {
        await redisClient.set(`otp:${user._id}`, hashedOtp, "EX", OTP_TTL_SECONDS);
        try {
          await OneTimeCode.deleteOne({ user_id: user._id, purpose: "identity", kind: "otp" });
        } catch {}
      } catch (redisErr) {
        request.log.warn({ err: redisErr }, "Redis unavailable, storing identity OTP in Mongo");
        try {
          await OneTimeCode.findOneAndUpdate(
            { user_id: user._id, purpose: "identity", kind: "otp" },
            { $set: { otp_hash: hashedOtp, expires_at: otpExpiresAt, created_at: new Date() } },
            { upsert: true }
          );
        } catch (mongoErr) {
          request.log.error({ err: mongoErr }, "Failed to store identity OTP in Mongo");
          return reply.code(503).send({
            error: "OTP verification is temporarily unavailable. Please try again."
          });
        }
      }

      const firstName = user.profile?.first_name || "";
      const lastName = user.profile?.last_name || "";
      const userName = `${firstName} ${lastName}`.trim() || "User";

      // Load HTML template for identity verification
      const templatePath = path.resolve("src/mails/verifyIdentity.html");
      let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");

      // Replace placeholders
      EmailHtmlTemplate = EmailHtmlTemplate.replace("{{otpCode}}", otp);
      EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

      // Send email
      await sendEmail({
        to: user.email,
        subject: "Verify Your Identity",
        html: EmailHtmlTemplate
      });

      return reply.code(403).send({
        error: "New device detected. Please verify with OTP sent to your email."
      });
    }

    // If device is trusted, update login history and proceed
    user.last_login_at = new Date();
    user.login_history.push({ ip, user_agent: userAgent, logged_in_at: new Date() });

    if (user.login_history.length > 50) {
      user.login_history.shift(); // cap history size
    }

    await user.save();

    // Issue JWT
    const token = request.server.jwt.sign(
      { user_id: user._id.toString(), email: user.email },
      { expiresIn: "1d" }
    );

    // Save token in Redis with expiry (1 day) - optional if Redis unavailable
    try {
      await redisClient.set(cacheKey, token, "EX", 60 * 60 * 24);
    } catch (redisErr) {
      request.log.warn("Failed to save token in Redis");
    }

    // Check origin header
    const origin = request.headers.origin;

    // Prepare response with token and user data
    const responseData = { 
      message: "Login successful", 
      user, 
      token 
    };

    // For web: also set httpOnly cookie as fallback/additional security
    if (origin !== process.env.MOBILE_APP_URL) {
      reply.setCookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 // 1 day
      });
    }

    return reply.send(responseData);

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const verifyIdentityByOtp = async (request, reply) => {
  try {
    const { email, otp } = request.body;

    if (!email || !otp) {
      return reply.code(400).send({ error: "Email and OTP required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(400).send({ error: "Invalid user" });
    }

    let storedOtpHash = null;
    try {
      storedOtpHash = await redisClient.get(`otp:${user._id}`);
    } catch (redisErr) {
      request.log.warn({ err: redisErr }, "Redis unavailable for OTP verification, falling back to Mongo");
    }

    if (!storedOtpHash) {
      const doc = await OneTimeCode.findOne({
        user_id: user._id,
        purpose: "identity",
        kind: "otp",
        expires_at: { $gt: new Date() }
      }).sort({ created_at: -1 });
      storedOtpHash = doc?.otp_hash || null;
    }

    if (!storedOtpHash) {
      return reply.code(400).send({ error: "No OTP request found or OTP expired" });
    }

    // Compare submitted OTP with stored hash
    const otpValid = await request.server.bcrypt.compare(otp, storedOtpHash);
    if (!otpValid) {
      return reply.code(400).send({ error: "Invalid OTP" });
    }

    // OTP is valid → clear it from Redis
    try {
      await redisClient.del(`otp:${user._id}`);
    } catch (redisErr) {
      request.log.warn({ err: redisErr }, "Failed to clear OTP from Redis");
    }
    try {
      await OneTimeCode.deleteOne({ user_id: user._id, purpose: "identity", kind: "otp" });
    } catch {}

    // Update login history with current device info
    const ip = request.ip || request.headers['x-real-ip'];
    const userAgent = request.headers['user-agent'];

    user.login_history.push({ ip, user_agent: userAgent, logged_in_at: new Date() });
    if (user.login_history.length > 50) {
      user.login_history.shift(); // cap history size
    }

    user.last_login_at = new Date();
    await user.save();

    // Issue JWT
    const token = request.server.jwt.sign(
      { user_id: user._id.toString(), email: user.email },
      { expiresIn: "1d" }
    );

    try {
      await redisClient.set(`session:${user._id}`, token, "EX", 60 * 60 * 24);
    } catch (redisErr) {
      request.log.warn({ err: redisErr }, "Failed to save session token in Redis");
    }

    // Check origin header
    const origin = request.headers.origin;

    // Prepare response with token and user data
    const responseData = { 
      message: "Login successful", 
      user, 
      token 
    };

    // For web: also set httpOnly cookie as fallback/additional security
    if (origin !== process.env.MOBILE_APP_URL) {
      reply.setCookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 // 1 day
      });
    }

    return reply.send(responseData);

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const resendVerifyIdentityOtp = async (request, reply) => {
  try {
    const { email } = request.body;

    if (!email) {
      return reply.code(400).send({ error: "Email required" });
    }

    const user = await User.findOne({ email }).populate("profile");
    if (!user) {
      return reply.code(400).send({ error: "Invalid user" });
    }

    // Redis key for rate limiting
    const rateLimitKey = `otp_resend_count:${user._id}`;

    // Get current count
    let resendCount;
    try {
      resendCount = await redisClient.get(rateLimitKey);
    } catch (redisErr) {
      resendCount = null;
    }
    
    if (resendCount === null) {
      const counterDoc = await OneTimeCode.findOne({
        user_id: user._id,
        purpose: "identity",
        kind: "resend_counter",
        expires_at: { $gt: new Date() }
      });
      resendCount = counterDoc?.count ?? 0;
    } else {
      resendCount = resendCount ? parseInt(resendCount, 10) : 0;
    }

    if (resendCount >= 2) {
      return reply.code(429).send({ error: "Resend limit reached. Try again after 24 hours." });
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await request.server.bcrypt.hash(otp, 10);

    try {
      await redisClient.set(`otp:${user._id}`, hashedOtp, "EX", OTP_TTL_SECONDS);
    } catch (redisErr) {
      request.log.warn({ err: redisErr }, "Redis unavailable, storing resend OTP in Mongo");
      const otpExpiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);
      await OneTimeCode.findOneAndUpdate(
        { user_id: user._id, purpose: "identity", kind: "otp" },
        { $set: { otp_hash: hashedOtp, expires_at: otpExpiresAt, created_at: new Date() } },
        { upsert: true }
      );
    }

    const counterExpiresAt = new Date(Date.now() + RESEND_TTL_SECONDS * 1000);
    try {
      const newCount = await redisClient.incr(rateLimitKey);
      if (newCount === 1) {
        await redisClient.expire(rateLimitKey, RESEND_TTL_SECONDS);
      }
    } catch (redisErr) {
      await OneTimeCode.findOneAndUpdate(
        { user_id: user._id, purpose: "identity", kind: "resend_counter" },
        { $setOnInsert: { expires_at: counterExpiresAt, created_at: new Date() }, $inc: { count: 1 } },
        { upsert: true }
      );
    }

    const firstName = user.profile?.first_name || "";
    const lastName = user.profile?.last_name || "";
    const userName = `${firstName} ${lastName}`.trim() || "User";

    // Load HTML template
    const templatePath = path.resolve("src/mails/verifyIdentity.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");

    // Replace placeholders
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{otpCode}}", otp);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

    // Send email
    await sendEmail({
      to: user.email,
      subject: "Resend Identity Verification OTP",
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ message: "OTP resent successfully. Please check your email." });

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const logoutUser = async (request, reply) => {
  try {
    const origin = request.headers.origin;
    const userId = request.user._id;
    const cacheKey = `session:${userId}`;

    // Decide where to read token from
    let token;
    if (origin === process.env.MOBILE_APP_URL) {
      // Mobile app: expect Bearer token in Authorization header
      if (request.headers.authorization) {
        const parts = request.headers.authorization.split(" ");
        if (parts.length === 2 && parts[0] === "Bearer") {
          token = parts[1];
        }
      }
    } else {
      // Web: use cookie
      token = request.cookies?.token;
    }

    if (!token) {
      return reply.code(400).send({
        success: false,
        message: "No active token found"
      });
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET);

      try {
        await redisClient.del(cacheKey);
      } catch (error) {
        request.log.debug({ cacheKey }, "Cache miss for logout");
      }

      if (origin === process.env.MOBILE_APP_URL) {
        // ✅ Mobile: no cookie clearing
        return reply.code(200).send({
          success: true,
          message: "Logout successfully (mobile)"
        });
      } else {
        // ✅ Web: clear cookie
        reply.clearCookie("token", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          path: "/",
        });

        return reply.code(200).send({
          success: true,
          message: "Logout successfully"
        });
      }

    } catch (error) {
      return reply.code(400).send({
        success: false,
        message: error.message
      });
    }

  } catch (error) {
    console.error(error);
    reply.code(500).send({ success: false, message: "Something went wrong" });
  }
};

export const changePassword = async (request, reply) => {
  try {
    const { old_password, new_password } = request.body;

    if (!old_password || !new_password) {
      return reply.code(400).send({ error: "Old and new password required" });
    }

    // request.user is set by fastify.authenticate
    const user = await User.findById(request.user._id);

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Block password changes for social logins 
    if (user.auth_provider !== "local") { 
      return reply.code(400).send({
        message: `Password change not allowed. Please log in with your ${user.auth_provider} account.`
      });
    }
    
    // Verify old password
    const valid = await request.server.bcrypt.compare(old_password, user.password_hash);
    if (!valid) {
      return reply.code(401).send({ error: "Old password is incorrect" });
    }

    // Hash new password
    const newHash = await request.server.bcrypt.hash(new_password);
    user.password_hash = newHash;

    // Optionally update a timestamp
    user.updated_at = new Date();

    await user.save();

    reply.code(200).send({ 
      success: true,
      message: "Password changed successfully" 
    });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const forgotPassword = async (request, reply) => {
  try {
    const { email } = request.body;
    if (!email) {
      return reply.code(400).send({ error: "Email is required" });
    }

    const user = await User.findOne({ email }).populate("profile");
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Block password changes for social logins 
    if (user.auth_provider === "google" || user.auth_provider === "apple") { 
      return reply.code(400).send({
        message: `Password not set for this user. Please log in with your ${user.auth_provider} account.`
      });
    }

    // Redis key for rate limiting
    const rateLimitKey = `forgot_password_resend_count:${user._id}`;
    let resendCount = await redisClient.get(rateLimitKey);
    resendCount = resendCount ? parseInt(resendCount, 10) : 0;

    if (resendCount >= 3) {
      return reply.code(429).send({ error: "You have reached the maximum password reset requests. Try again after 24 hours." });
    }

    // Generate JWT reset token (expires in 1 hour)
    const token = jwt.sign(
      { user_id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Save token in Redis with TTL (1 hour)
    await redisClient.set(`reset_token:${user._id}`, token, "EX", 60 * 60);

    // Increment resend counter with 24h TTL
    if (resendCount === 0) {
      await redisClient.set(rateLimitKey, 1, "EX", 60 * 60 * 24);
    } else {
      await redisClient.incr(rateLimitKey);
    }

    const firstName = user.profile?.first_name || "";
    const lastName = user.profile?.last_name || "";
    const userName = `${firstName} ${lastName}`.trim() || "User";

    // frontend url not backend apis
    const verificationLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
        
    // Load HTML template
    const templatePath = path.resolve("src/mails/resetPassword.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
    
    // Replace placeholders
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{verificationLink}}", verificationLink);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);
    
    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Reset Password", 
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ 
      message: "Password reset email sent successfully",
      remainingAttempts: 3 - (resendCount + 1)
    });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const resetPassword = async (request, reply) => {
  try {
    const { token } = request.query;
    const { newPassword } = request.body;

    if (!token || !newPassword) {
      return reply.code(400).send({ error: "Token and new password required" });
    }

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.user_id);
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Check Redis for stored reset token
    const storedToken = await redisClient.get(`reset_token:${user._id}`);
    if (!storedToken || storedToken !== token) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    // Hash new password
    const password_hash = await request.server.bcrypt.hash(newPassword);

    user.password_hash = password_hash;
    await user.save();

    // Delete token from Redis
    await redisClient.del(`reset_token:${user._id}`);

    reply.code(200).send({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const suspendAccount = async (request, reply) => {
  try {
    const userId = request.user._id;
    const { id } = request.params;

    const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "moderator"], "suspend_users_account");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });
  
    const user = await User.findById(id).populate("profile");

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.account_status === "suspended") {
      return reply.code(400).send({ error: "Account is already suspended" });
    }

    user.account_status = "suspended";
    user.updated_at = new Date();

    await user.save();

    const firstName = user.profile?.first_name || "";
    const lastName = user.profile?.last_name || "";
    const userName = `${firstName} ${lastName}`.trim() || "User";
    
    const templatePath = path.resolve("src/mails/suspendUserAccount.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
    
    // Replace placeholder with actual link
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Suspended Account", 
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ message: "Suspended account email sent successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
}

export const accountDeactivationRequest = async (request, reply) => {
  try {
    const userId = request.user._id;
    const user = await User.findById(userId).populate("profile");

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Redis key for rate limiting
    const rateLimitKey = `deactivation_resend_count:${user._id}`;
    let resendCount = await redisClient.get(rateLimitKey);
    resendCount = resendCount ? parseInt(resendCount, 10) : 0;

    if (resendCount >= 3) {
      return reply.code(429).send({ error: "You have reached the maximum deactivation requests. Try again after 24 hours." });
    }

    // Generate deactivation token
    const token = jwt.sign(
      { user_id: userId.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Save token in Redis with TTL (1 day)
    await redisClient.set(`deactivation_token:${user._id}`, token, "EX", 60 * 60 * 24);

    // Increment resend counter with 24h TTL
    if (resendCount === 0) {
      await redisClient.set(rateLimitKey, 1, "EX", 60 * 60 * 24);
    } else {
      await redisClient.incr(rateLimitKey);
    }

    const firstName = user.profile?.first_name || "";
    const lastName = user.profile?.last_name || "";
    const userName = `${firstName} ${lastName}`.trim() || "User";

    // Deactivation link
    const deactivationLink = `${process.env.FRONTEND_URL}/deactivate-account?token=${token}`;

    // Load HTML template
    const templatePath = path.resolve("src/mails/deactivateAccountRequest.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");

    // Replace placeholders
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{deactivationLink}}", deactivationLink);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Deactivate Account Request", 
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ 
      message: "Request to deactivate account email sent successfully",
      remainingAttempts: 3 - (resendCount + 1)
    });

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const deactivateAccount = async (request, reply) => {
  try {
    const { token } = request.query;

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.user_id).populate("profile");
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Check Redis for stored deactivation token
    const storedToken = await redisClient.get(`deactivation_token:${user._id}`);
    if (!storedToken || storedToken !== token) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    // Deactivate account
    user.account_status = "deactivated";
    user.updated_at = new Date();
    await user.save();

    // Delete deactivation token from Redis
    await redisClient.del(`deactivation_token:${user._id}`);

    // Generate reactivation token
    const reactivationToken = jwt.sign(
      { user_id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Save reactivation token in Redis with TTL (7 days)
    await redisClient.set(`reactivation_token:${user._id}`, reactivationToken, "EX", 60 * 60 * 24 * 7);

    const firstName = user.profile?.first_name || "";
    const lastName = user.profile?.last_name || "";
    const userName = `${firstName} ${lastName}`.trim() || "User";

    // Reactivation link
    const reactivationLink = `${process.env.FRONTEND_URL}/reactivate-account?token=${reactivationToken}`;

    // Load HTML template
    const templatePath = path.resolve("src/mails/deactivatedAccount.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");

    // Replace placeholders
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{reactivationLink}}", reactivationLink);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);

    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Deactivated Account", 
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ message: "Account deactivated successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const reactivateAccount = async (request, reply) => {
  try {
    const { token } = request.query;
    if (!token) return reply.code(400).send({ error: "Token required" });

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.user_id);
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.account_status === "active") {
      return reply.code(400).send({ error: "User account is already active" });
    }

    if (user.account_status === "suspended") {
      return reply.code(400).send({ error: "Account is currently suspended" });
    }

    // Check Redis for stored reactivation token
    const storedToken = await redisClient.get(`reactivation_token:${user._id}`);
    if (!storedToken || storedToken !== token) {
      return reply.code(400).send({ error: "Token already used or invalid" });
    }

    // Reactivate account
    user.account_status = "active";
    user.updated_at = new Date();
    await user.save();

    // Delete token from Redis
    await redisClient.del(`reactivation_token:${user._id}`);

    reply.code(200).send({ message: "Account reactivated successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};
