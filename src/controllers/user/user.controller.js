import User from '../../models/users/user.model.js';
import jwt from "jsonwebtoken"
import { sendEmail } from '../../utils/email.js';
import fs from "fs"; 
import path from "path";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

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
    const user = await User.findById(userId).select('-password_hash -verification_token');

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

    if (!email || !password) {
      return reply.code(401).send({ error: "Email and password required" });
    }

    const existingUser = await User.findOne({ email });
    
    // if (existingUser.is_email_verified === false) {
    //   return reply.code(400).send({ 
    //     error: "User already exists with an unverified email" 
    //   });
    // }
    
    if (existingUser) {
      return reply.code(409).send({ error: "User already exists" });
    }

    const password_hash = await request.server.bcrypt.hash(password);

    const user = await User.create({
      email,
      password_hash,
      auth_provider: "local",
      account_status: "pending_verification"
    });

    // Generate verification token
    const token = jwt.sign(
      { user_id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    user.verification_token = token;
    user.resendVerificationCount += 1;
    await user.save();

    const verificationLink = `${process.env.APP_URL}/api/v1/verify-email?token=${token}`;

    // Load HTML template
    const templatePath = path.resolve("src/templates/verifyEmail.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");

    // Replace placeholder with actual link
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{verificationLink}}", verificationLink);

    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Verify your Email", 
      html: EmailHtmlTemplate
    });

    reply.code(201).send({ message: "User registered. Please check your email to verify." });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const login = async (request, reply) => {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password required' });
    }

    const user = await User.findOne({ email });

    if (!user) return reply.code(400).send({ 
      error: 'Invalid credentials' 
    });

    if (user.is_email_verified === false) {
      return reply.code(400).send({ 
        error: "Verify your email address in order to login" 
      });
    }

    if (user.account_status !== 'active') return reply.code(403).send({ 
      error: 'Account not active' 
    });

    // Use bcrypt from Fastify plugins
    const valid = await request.server.bcrypt.compare(password, user.password_hash);
    if (!valid) return reply.code(401).send({ 
      error: 'Invalid credentials' 
    });

    // Update last login
    user.last_login_at = new Date();
    await user.save();

    // Sign JWT using Fastify plugin
    const token = request.server.jwt.sign({ user_id: user._id.toString(), email: user.email });

    reply
      .setCookie("token", token, {
        httpOnly: true,       // cannot be accessed via JS in browser
        secure: process.env.NODE_ENV === "production",  // only sent over HTTPS
        path: "/",            // cookie available across the app
        maxAge: 60 * 60 * 24  // 1 day in seconds
      })
      .send({ 
        message: "Login successful", 
        user 
      });

  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const logoutUser = async (request, reply) => {
  try {
    const token = request.cookies.token;

    if (!token) {
      return reply.code(400).send({ 
        success: false, 
        message: "No active token found" 
      });
    }
      
    // verification step
    try {
      jwt.verify(token, process.env.JWT_SECRET);

      // ✅ Clear the cookie
      reply.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // only over HTTPS
        path: "/",    // cookie path scope
      });

      reply.code(200).send({
        success: true,
        message: "Logout successfully"
      });

    } catch (error) {

      return reply.code(400).send({ 
        success: false, 
        message: error 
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

    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Block password changes for social logins 
    if (user.auth_provider === "google" || user.auth_provider === "apple") { 
      return reply.code(400).send({
        message: `Password not set for this user. Please log in with your ${user.auth_provider} account.`
      });
    }

    const now = new Date();

    // Reset counter if 24h passed
    if (!user.sendForgotpaswordCountResetAt || now > user.sendForgotpaswordCountResetAt) {
      user.sendForgotpaswordCount = 0;
      user.sendForgotpaswordCountResetAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24h later
    }

     // Check limit
    if (user.sendForgotpaswordCount >= 2) {
      return reply.code(429).send({ error: "You have reached the maximum resend attempts. Try again some other time." });
    }

    // Generate JWT reset token (expires in 1 hour)
    const token = jwt.sign(
      { user_id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Save token in verification_token
    user.verification_token = token;
    user.sendForgotpaswordCount += 1;
    await user.save();

    // frontend url not backend apis
    const verificationLink = `${process.env.APP_URL}/api/v1/reset-password?token=${token}`;
        
    // Load HTML template
    const templatePath = path.resolve("src/templates/resetPassword.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
    
    // Replace placeholder with actual link
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{verificationLink}}", verificationLink);
    
    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Reset Password", 
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ message: "Password reset email sent successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const resetPassword = async (request, reply) => {
  try {
    const {token} = request.query;
    const { newPassword } = request.body;

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    const user = await User.findOne({
      _id: decoded.user_id,
      verification_token: token
    });

    if (!user) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    // Hash new password
    const password_hash = await request.server.bcrypt.hash(newPassword);

    user.password_hash = password_hash;
    user.verification_token = null; // clear token after use
    await user.save();

    reply.code(200).send({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const suspendAccount = async (request, reply) => {
  try {
    const AdminUserId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: AdminUserId });
    
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("suspend_users_account")) {
        return reply.code(403).send({ error: "You are not authorized to suspend users account." });
    }

    const { userId } = request.params;

    const user = await User.findById(userId);

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (user.account_status === "suspended") {
      return reply.code(400).send({ error: "Account is already suspended" });
    }

    user.account_status = "suspended";
    user.updated_at = new Date();

    await user.save();


    const templatePath = path.resolve("src/templates/suspendUserAccount.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
    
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

    const user = await User.findById(userId);

    if (!user) {
      return reply.code(404).send({ error: "User not found" });
    }

    // Generate reactivation token
    const token = jwt.sign(
      { user_id: userId.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    user.deactivation_token = token;
    await user.save()

    // deactivation link
    const deactivationLink = `${process.env.APP_URL}/api/v1/deactivate-account?token=${token}`

    const templatePath = path.resolve("src/templates/deactivateAccountRequest.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
    
    // Replace placeholder with actual link
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{deactivationLink}}", deactivationLink);
    

    // Send email
    await sendEmail({ 
      to: user.email, 
      subject: "Deactivate Account Request", 
      html: EmailHtmlTemplate
    });

    reply.code(200).send({ message: "Request to deactivate account email sent successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
}

export const deactivateAccount = async (request, reply) => {
  try {
    const {token} = request.query;

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    const user = await User.findOne({
      _id: decoded.user_id,
      deactivation_token: token
    });

    if (!user) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    user.account_status = "deactivated";
    user.updated_at = new Date();
    user.deactivation_token = null;

    await user.save();

    // Generate reactivation token
    const reactivationToken = jwt.sign(
      { user_id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    user.reactivation_token = reactivationToken;
    await user.save()

    // reactivation link
    const reactivationLink = `${process.env.APP_URL}/api/v1/user/reactivate-account?token=${reactivationLink}`

    const templatePath = path.resolve("src/templates/deactivatedAccount.html");
    let EmailHtmlTemplate = fs.readFileSync(templatePath, "utf8");
    
    // Replace placeholder with actual link
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{reactivationLink}}", reactivationLink);
    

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
}

export const reactivateAccount = async (request, reply) => {
  try {
    const { token } = request.query;

    if (!token) return reply.code(400).send({ error: "Token required" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      _id: decoded.user_id,
      reactivation_token: token
    });

    if (!user) {
      return reply.code(400).send({ error: "Invalid or expired token" });
    }

    if (user.account_status === "active") {
      return reply.code(400).send({error: "User account is active"})
    }

    if (user.account_status === "suspended") {
      return reply.code(400).send({error: "Account is currently suspended"})
    }

    if (user.reactivation_token !== token) {
      return reply.code(400).send({ error: "Token already used or invalid" });
    }

    user.account_status = "active";
    user.reactivation_token = null;
    user.updated_at = new Date();
    await user.save();
    
    reply.code(200).send({ message: "Account reactivated successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
}
