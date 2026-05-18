import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import User from "../../models/users/user.model.js";
import { redisClient } from "../../config/redis.js"

// Apple JWKS client
const client = jwksClient({
  jwksUri: "https://appleid.apple.com/auth/keys",
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 600000, // 10 minutes
});

// Get Apple public key
function getAppleKey(header, callback) {
  client.getSigningKey(header.kid, function (err, key) {
    if (err) return callback(err);
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

export async function appleAuth(request, reply) {
  try {
    const { identity_token } = request.body;

    if (!identity_token) {
      return reply.code(400).send({
        success: false,
        message: "Missing Apple identity token",
      });
    }

    // 🔐 Verify Apple JWT
    const decoded = await new Promise((resolve, reject) => {
      jwt.verify(
        identity_token,
        getAppleKey,
        {
          algorithms: ["RS256"],
          issuer: "https://appleid.apple.com",
          // IMPORTANT: replace with your Apple Service ID or Bundle ID
          audience: process.env.APPLE_CLIENT_ID,
        },
        (err, decodedToken) => {
          if (err) return reject(err);
          resolve(decodedToken);
        }
      );
    });

    const {
      sub, // unique Apple user ID
      email,
      email_verified,
    } = decoded;

    // 🔎 Find user (Apple-first strategy)
    let user = await User.findOne({ appleId: sub });

    // fallback if first login with email
    if (!user && email) {
      user = await User.findOne({ email });
    }

    const isNewUser = !user;

    // 🚫 Prevent provider conflict
    if (user && user.auth_provider === "local") {
      return reply.code(401).send({
        success: false,
        message: "Login with your email and password",
      });
    }

    // 🆕 Create new user
    if (!user) {
      const password = process.env.APPLE_CLIENT_PASSWORD;
      const password_hash = await request.server.bcrypt.hash(password);

      user = await User.create({
        password_hash,
        appleId: sub,
        email: email || null, // may be null after first login
        account_status: "active",
        auth_provider: "apple",
        is_email_verified: email_verified === "true" || email_verified === true,
        last_login_at: new Date(),
      });
    } else {
      const cacheKey = `session:${user._id}`;

      // 🔍 Check Redis for existing active token BEFORE mutating user
      const existingToken = await redisClient.get(cacheKey);
      if (existingToken) {
        try {
          jwt.verify(existingToken, process.env.JWT_SECRET);
          // Token still valid → block login
          return reply.code(403).send({
            success: false,
            message: "User already has an active session",
          });
        } catch (err) {
          // Token expired → clear Redis and allow login
          await redisClient.del(cacheKey);
        }
      }

      // 🔄 Update existing user
      user.appleId = sub;
      user.last_login_at = new Date();

      // update email only if not set
      if (!user.email && email) {
        user.email = email;
      }
      
      await user.save();
    }
    
    const cacheKey = `session:${user._id}`

    // 🎟️ Generate JWT session
    const token = request.server.jwt.sign(
      {
        user_id: user._id.toString(),
        email: user.email,
      },
      { expiresIn: "1d" }
    );

    // Save token in Redis with expiry
    await redisClient.set(cacheKey, token, "EX", 60 * 60 * 24);

    const origin = request.headers.origin;

    if (origin === process.env.MOBILE_APP_URL) {
      // 📱 Mobile app: return token in body
      return reply.send({
        success: true,
        message: isNewUser ? "Signup successful" : "Login successful",
        user,
        token,
      });
    } else {
      // 🌐 Web: set httpOnly cookie
      return reply
        .setCookie("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 24,
        })
        .send({
          success: true,
          message: isNewUser ? "Signup successful" : "Login successful",
          user,
        });
    }

  } catch (error) {
    console.error("Apple Auth Error:", error);
    return reply.code(500).send({
      success: false,
      message: "Apple authentication failed",
    });
  }
}