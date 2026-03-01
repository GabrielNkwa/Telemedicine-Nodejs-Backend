import User from "../../models/users/user.model.js";

export async function googleAuth(request, reply) {
  try {
    const { id_token } = request.body;
    if (!id_token) {
      return reply.code(400).send({ success: false, message: "Missing Google ID token" });
    }

    // Verify token with Google
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${id_token}`);
    const userInfo = await response.json();
    if (userInfo.error_description) {
      return reply.code(400).send({ success: false, message: "Invalid Google token" });
    }

    let user = await User.findOne({ email: userInfo.email });
    const isNewUser = !user;

    if (user && user.auth_provider === "local") {
      return reply.code(401).send({ success: false, message: "Login with your email and password" });
    }

    if (!user) {
      const password = process.env.GOOGLE_CLIENT_PASSWORD;
      const password_hash = await request.server.bcrypt.hash(password);

      user = await User.create({
        password_hash,
        googleId: userInfo.sub,
        email: userInfo.email,
        account_status: "active",
        auth_provider: "google",
        is_email_verified: true,
        last_login_at: new Date(),
      });
    } else {
      user.googleId = userInfo.sub;
      user.last_login_at = new Date();
      await user.save();
    }

    // Issue JWT
    const token = request.server.jwt.sign({ user_id: user._id.toString(), email: user.email });

    console.log("OAuth token: ", token)
    reply
      .setCookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24,
      })
      .send({ 
        success: true, 
        message: isNewUser ? "Signup successful" : "Login successful", 
        user
      });

  } catch (error) {
    return reply.code(500).send({ success: false, message: `OAuth error: ${error.message}` });
  }
}
