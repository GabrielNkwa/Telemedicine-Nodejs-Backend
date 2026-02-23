// server.js
import 'dotenv/config';
import Fastify from "fastify";
import multipart from "@fastify/multipart";
import fastifyCookie from "@fastify/cookie";
import fastifyJwt from "@fastify/jwt";
import jwt from "jsonwebtoken"
import helmet from "@fastify/helmet"
import { RateLimiterRedis } from "rate-limiter-flexible"; 
import Redis from "ioredis";
import fastifyOauth2 from "@fastify/oauth2";

import connectToDB from "./src/database/db.js";
import config from './src/utils/config.js';
import bcryptPlugin from './src/plugins/bcrypt.js';

import User from "./src/models/users/user.model.js";
import AuditLog from './src/models/auditAndCompliance/auditLogs.model.js';

import authRoutes from './src/routes/users/user.route.js';
import organizationRoutes from './src/routes/organizations/organization.route.js';
import emailRoutes from './src/routes/email/email.routes.js';
import smsRoutes from './src/routes/sms/sms.routes.js';
import organizationDepartmentRoutes from './src/routes/organizations/orgDepartent.routes.js';
import organizationMemberRoutes from './src/routes/organizations/orgMembers.routes.js';
import doctorProfileRoutes from './src/routes/users/doctorProfile.routes.js';
import counselorProfileRoutes from './src/routes/users/counselorProfile.routes.js';
import nurseProfileRoutes from "./src/routes/users/nurseProfile.routes.js"
import patientProfileRoutes from "./src/routes/users/patientProfile.routes.js"
import pharmacistProfileRoutes from "./src/routes/users/pharmacistProfile.routes.js"
import socialWorkerProfileRoutes from "./src/routes/users/socialWorkerProfile.routes.js"
import adminProfileRoutes from "./src/routes/users/adminProfile.routes.js"
import appointmentRoutes from './src/routes/appointments/appointments.routes.js';
import dataAccessLogRoutes from './src/routes/auditAndCompliance/dataAccessLogs.routes.js';
import consentRecordsRoutes from './src/routes/auditAndCompliance/consentRecord.routes.js'
import auditLogRoutes from './src/routes/auditAndCompliance/auditLogs.routes.js'
import medicationRoutes from './src/routes/presAndMeds/medications.routes.js'
import medicationInventoryRoutes from './src/routes/presAndMeds/medicationsInv.routes.js';
import prescriptionRoutes from './src/routes/presAndMeds/prescriptions.routes.js';
import prescriptionItemRoutes from './src/routes/presAndMeds/presItem.routes.js'
import sysSetAndConfigRoutes from './src/routes/systemConfiguration/systemSetAndConfig.routes.js';

// import { initRealtimecomm } from './src/services'

// create fastify app with logger enabled
const app = Fastify({ logger: true });
const JWT_SECRET = process.env.JWT_SECRET;

// create Redis CLient
const redisClient = new Redis(process.env.REDIS_URL);

// Register plugins
await app.register(fastifyJwt, { secret: process.env.JWT_SECRET});
await app.register(bcryptPlugin);
await app.register(helmet, { contentSecurityPolicy: false });
await app.register(multipart, {limits: { fileSize: 5 * 1024 * 1024 }});// 5 MB
await app.register(fastifyCookie, { secret: process.env.JWT_SECRET, hook: "onRequest" });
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

// Rate Limiter setup 
const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "middleware",
  points: 10, // 10 requests
  duration: 60 // per 60 seconds by user id or IP
});

//fastify.authenticate method
app.decorate("authenticate", async function (request, reply) {
  try {
    const token = request.cookies.token;
    if (!token) {
      return reply.code(401).send({
        success: false,
        message: "Unauthorized: No token provided"
      });
    }
    // verify JWT
    const decodedToken = jwt.verify(token, JWT_SECRET);
    // find user in DB
    const user = await User.findById(decodedToken.user_id).select("-password_hash");
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "Invalid or expired token"
      });
    }
    // attach user to request
    request.user = user;
    // continue to route handler
  } catch (error) {
    return reply.code(500).send({
      success: false,
      message: `Error: ${error.message}`
    });
  }
});

app.get("/api/v1/auth/google/callback", async function (request, reply) {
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
});


// Register routes
app.register(authRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(emailRoutes, {prefix: "/api/v1" });
app.register(organizationRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(smsRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(organizationDepartmentRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(organizationMemberRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(doctorProfileRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(counselorProfileRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(nurseProfileRoutes, { prefix: "/api/v1", redis: redisClient });
app.register(patientProfileRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(pharmacistProfileRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(socialWorkerProfileRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(adminProfileRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(appointmentRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(dataAccessLogRoutes, { prefix: "/api/v1" })
app.register(consentRecordsRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(auditLogRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(medicationRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(medicationInventoryRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(prescriptionRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(prescriptionItemRoutes, { prefix: "/api/v1", redis: redisClient })
app.register(sysSetAndConfigRoutes, { prefix: "/api/v1", redis: redisClient })


// Add request/response logging hooks
app.addHook("onRequest", async (request, reply) => {
  app.log.info({ method: request.method, url: request.url }, "Incoming request");
});

app.addHook("onResponse", async (request, reply) => {
  app.log.info({ statusCode: reply.statusCode, url: request.url }, "Response sent");
});

// Rate Limiter Hook against bots or DDoS attacks
app.addHook("onRequest", async (request, reply) => {
  try {
    const key = request.user ? request.user._id.toString() : request.ip;
    await rateLimiter.consume(key);
  } catch (rejRes) {
    reply.code(429).send({
      success: false,
      message: `Too Many Requests from ip ${request.ip} adrress`
    });
  }
});

// Audit Log
app.addHook("onResponse", async (request, reply) => {
  try {
    const userId = request.user ? request.user._id : null;
    const userAgent = request.headers['user-agent'] || "Unknown";

    await AuditLog.create({
      user_id: userId,
      access_method: request.method,
      accessed_url: request.url,
      ip_address: request.ip,
      user_agent: userAgent,
      success: reply.statusCode < 400, // mark success/failure
      failure_reason: reply.statusCode >= 400 ? reply.statusMessage : null
    });

    app.log.info({ statusCode: reply.statusCode, url: request.url }, "Audit log saved");
  } catch (err) {
    app.log.error("Failed to save audit log", err);
  }
});

// server port
const port = config.PORT || 3000;

// start server and database
const start = async () => {
  try {
    await app.listen({ port });
    app.log.info(`Server running on port ${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

connectToDB().then(start).catch(err => {
  app.log.error("Failed to connect to DB", err);
  process.exit(1);
});
