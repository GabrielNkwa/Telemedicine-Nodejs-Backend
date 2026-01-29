import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { sendEmail } from "../../utils/email.js";
import User from "../../models/users/user.model.js";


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

    if (user.verification_token !== token) {
      return reply.code(400).send({ error: "Token already used or invalid" });
    }

    user.account_status = "active";
    user.is_email_verified = true;
    user.verification_token = null; // expire token immediately
    await user.save();

    reply.code(200).send({ 
      success: true,
      message: "Email verified successfully" 
    });

  } catch (err) {
    console.error(err);
    reply.code(400).send({ error: "Invalid or expired token" });
  }
};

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

    const now = new Date();

    // Reset counter if 24h passed
    if (!user.resendVerificationResetAt || now > user.resendVerificationResetAt) {
      user.resendVerificationCount = 0;
      user.resendVerificationResetAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24h later
    }

    // Check limit
    if (user.resendVerificationCount >= 2) {
      return reply.code(429).send({ error: "You have reached the maximum resend attempts. Try again after 24 hours." });
    }

    // Generate new token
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

    reply.code(200).send({ message: "Verification email resent successfully" });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

