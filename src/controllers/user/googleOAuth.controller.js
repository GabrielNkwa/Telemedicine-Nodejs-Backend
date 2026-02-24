import User from "../../models/users/user.model.js";
import fastifyOauth2 from "@fastify/oauth2";

// Google OAuth
await app.register(fastifyOauth2, {
  name: "googleOAuth2",
  scope: ["profile", "email", "openid"],
  credentials: {
    client: {
      id: process.env.GOOGLE_CLIENT_ID,
      secret: process.env.GOOGLE_CLIENT_SECRET
    },
    auth: fastifyOauth2.GOOGLE_CONFIGURATION
  },
  startRedirectPath: "/api/v1/auth/google",
  callbackUri: `http://localhost:3000/api/v1/auth/google/callback`
});


export const googleOAuthCallback = async (request, reply) => {
    try {
        const tokenResponse = await this.googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(request);
        
        // Use tokenResponse.access_token to fetch user profile from Google
        const userInfo = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenResponse.token.access_token}` }
        }).then(res => res.json());

        // Find or create user in DB
        let user = await User.findOne({ googleId: userInfo.id });
        if (!user) {
        user = await User.findOne({ email: userInfo.email });
        if (user) {
            // Link existing account to Google
            user.googleId = userInfo.id;
            user.auth_provider = "google";
            await user.save();
        }
        };

        if (!user) {
        const password = process.env.GOOGLE_CLIENT_PASSWORD;
        const password_hash = await request.server.bcrypt.hash(password);

        user = await User.create({
            password_hash,
            googleId: userInfo.id,
            email: userInfo.email,
            account_status: "active",
            auth_provider: "google",
            is_email_verified: true
        });
        }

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
    } catch (error) {
        
    }
};
