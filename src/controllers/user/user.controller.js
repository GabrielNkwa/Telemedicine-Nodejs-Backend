import User from '../../models/users/user.model.js';
import jwt from "jsonwebtoken"
import nodemailer from "nodemailer";

export const register = async (request, reply) => {
  try {
    const { email, phone_number, password, is_vendor, is_customer } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: "Email and password required" });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { phone_number }] });
    if (existingUser) {
      return reply.code(409).send({ error: "User already exists" });
    }

    const password_hash = await request.server.bcrypt.hash(password);

    const user = await User.create({
      email,
      phone_number,
      password_hash,
      account_status: "pending_verification"
    });

    // Generate verification token
    const token = jwt.sign(
      { user_id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    console.log("====================== VERIFICATION TOKEN ===================")
    console.log(token)
    console.log("====================== VERIFICATION TOKEN ===================")
    

    user.verification_token = token;
    await user.save();

    const verificationLink = `${process.env.APP_URL}/api/verify-email?token=${token}`;

    // Send email
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: "587",
      secure: false,
      service: "gmail",
      auth: {
        user: process.env.EMAIL_HOST_USERNAME,
        pass: process.env.EMAIL_HOST_PASSWORD
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_HOST_USERNAME,
      to: user.email,
      subject: "Verify your Email",
      html: `<p>Hi, please verify your email by clicking <a href="${verificationLink}">here</a>.</p>`
    }).then(() => {
      console.log(`Verification mail sent to ${user.email}`)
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
    if (!user) return reply.code(400).send({ error: 'Invalid credentials' });
    if (user.account_status !== 'active') return reply.code(403).send({ error: 'Account not active' });

    // Use bcrypt from Fastify plugins
    const valid = await request.server.bcrypt.compare(password, user.password_hash);
    if (!valid) return reply.code(401).send({ error: 'Invalid credentials' });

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

