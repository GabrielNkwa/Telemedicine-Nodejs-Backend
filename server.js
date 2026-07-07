// server.js
import 'dotenv/config';
import Fastify from "fastify";
// Trigger nodemon restart
import multipart from "@fastify/multipart";
import fastifyCookie from "@fastify/cookie";
import fastifyJwt from "@fastify/jwt";
import jwt from "jsonwebtoken"
import helmet from "@fastify/helmet"
import { RateLimiterRedis } from "rate-limiter-flexible"; 
import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUI from "@fastify/swagger-ui";
import { redisClient, safeRedis, isRedisConnected } from './src/config/redis.js';


import connectToDB from "./src/database/db.js";
import config from './src/utils/config.js';
import bcryptPlugin from './src/plugins/bcrypt.js';

import User from "./src/models/users/user.model.js";
import AuditLog from './src/models/auditAndCompliance/auditLogs.model.js';

// Authentication Routes
import authRoutes from './src/routes/users/user.route.js';
import googleAuthRoutes from './src/routes/google/google.routes.js';
import emailRoutes from './src/routes/email/email.routes.js';
import smsRoutes from './src/routes/sms/sms.routes.js';

// Organization Routes
import organizationRoutes from './src/routes/organizations/organization.route.js';
import organizationDepartmentRoutes from './src/routes/organizations/orgDepartent.routes.js';
import organizationMemberRoutes from './src/routes/organizations/orgMembers.routes.js';

// User's Profile Routes
import doctorProfileRoutes from './src/routes/userProfiles/doctorProfile.routes.js';
import counselorProfileRoutes from './src/routes/userProfiles/counselorProfile.routes.js';
import nurseProfileRoutes from "./src/routes/userProfiles/nurseProfile.routes.js"
import patientProfileRoutes from "./src/routes/userProfiles/patientProfile.routes.js"
import pharmacistProfileRoutes from "./src/routes/userProfiles/pharmacistProfile.routes.js"
import socialWorkerProfileRoutes from "./src/routes/userProfiles/socialWorkerProfile.routes.js"
import adminProfileRoutes from "./src/routes/userProfiles/adminProfile.routes.js"

// Appointment Routes
import appointmentRoutes from './src/routes/appointments/appointments.routes.js';

// Consent Records and Log Routes
import dataAccessLogRoutes from './src/routes/auditAndCompliance/dataAccessLogs.routes.js';
import consentRecordsRoutes from './src/routes/auditAndCompliance/consentRecord.routes.js'
import auditLogRoutes from './src/routes/auditAndCompliance/auditLogs.routes.js'

// Medication Routes
import medicationRoutes from './src/routes/presAndMeds/medications.routes.js'
import medicationInventoryRoutes from './src/routes/presAndMeds/medicationsInv.routes.js';

// Prescription Routes
import prescriptionRoutes from './src/routes/presAndMeds/prescriptions.routes.js';
import prescriptionItemRoutes from './src/routes/presAndMeds/presItem.routes.js'

// System Configuration and Settings Routes
import sysSetAndConfigRoutes from './src/routes/systemConfiguration/systemSetAndConfig.routes.js';

// Insurance routes
import patientInsuranceRoutes from './src/routes/insurance/patientIns.routes.js';
import insuranceProviderRoutes from './src/routes/insurance/insuranceProvider.routes.js';
import insuranceClaimRoutes from './src/routes/insurance/insuranceClaim.routes.js'

// Cart and Wishlist Routes
import cartRoutes from './src/routes/cart/cart.routes.js';

// Admin Only Routes
import superAdminRoutes from './src/routes/admin/superAdmin.routes.js'
import orgPermRoutes from './src/routes/organizations/orgPermission.routes.js'

// Orders and Delivery Routes
import checkoutRoutes from './src/routes/ordersAndDelivery/order.routes.js'
import deliveryRoutes from './src/routes/ordersAndDelivery/deliveries.routes.js';
import OrderRoutes from './src/routes/ordersAndDelivery/orderItems.routes.js';

// Platform Config Routes
import platformConfigRoutes from './src/routes/platform/platform.routes.js';
import communityRoutes from './src/routes/socialMedia/community.routes.js';


// create fastify app with logger enabled
const app = Fastify({ logger: true });
const JWT_SECRET = process.env.JWT_SECRET;
const port = config.PORT || 3000;

app.get("/", async (_request, reply) => {
  return reply.send({
    message: "Marcusina Telemedicine API is running",
    docs: "/docs",
    health: "/health"
  });
});

app.get("/health", async (_request, reply) => {
  return reply.send({
    status: "ok",
    service: "telemedicine-backend",
    timestamp: new Date().toISOString()
  });
});

// Register plugins
await app.register(fastifyJwt, { secret: process.env.JWT_SECRET});
await app.register(bcryptPlugin);
await app.register(helmet, { contentSecurityPolicy: false });
await app.register(multipart, {limits: { fileSize: 5 * 1024 * 1024 }});// 5 MB
await app.register(fastifyCookie, { secret: process.env.JWT_SECRET, hook: "onRequest" });
await app.register(fastifyCors, {
  origin: (origin, cb) => {
    // Allow requests without origin (mobile apps)
    if (!origin) {
      return cb(null, true);
    }
    // Allow the frontend URL
    if (origin === process.env.FRONTEND_URL) {
      return cb(null, true);
    }
    // Otherwise, block
    return cb(new Error("Not allowed by CORS"), false);
  },
  credentials: true,
})

// Swagger docs generation
await app.register(fastifySwagger, {
  openapi: {
    info: {
      title: "Marcusina Telemedicine",
      description: "API endpoints for Marcusina healthcare platform",
      version: "1.0.0"
    },
    servers: [
      { url: `http://localhost:${port}/api/v1` }
    ]
  }
});

await app.register(fastifySwaggerUI, {
  routePrefix: "/docs",   // URL where docs will be available
  uiConfig: {
    docExpansion: "list", // expand endpoints list
    deepLinking: false
  },
  staticCSP: true,
  transformStaticCSP: (header) => header
});

// Rate Limiter setup 
const rateLimiter = new RateLimiterRedis({
  storeClient: safeRedis,
  keyPrefix: "middleware",
  points: 10, // 10 requests
  duration: 60 // per 60 seconds by user id or IP
});

//fastify.authenticate method
app.decorate("authenticate", async function (request, reply) {
  try {
    let token = request.cookies.token;
    
    // If no token in cookies, check Authorization header
    if (!token && request.headers.authorization) {
      const authHeader = request.headers.authorization;
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.slice(7);
      }
    }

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

// Register routes
app.register(authRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(emailRoutes, {prefix: "/api/v1" });
app.register(organizationRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(smsRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(organizationDepartmentRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(organizationMemberRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(doctorProfileRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(counselorProfileRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(nurseProfileRoutes, { prefix: "/api/v1", redis: safeRedis });
app.register(patientProfileRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(pharmacistProfileRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(socialWorkerProfileRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(adminProfileRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(appointmentRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(dataAccessLogRoutes, { prefix: "/api/v1" })
app.register(consentRecordsRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(auditLogRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(medicationRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(medicationInventoryRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(prescriptionRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(prescriptionItemRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(sysSetAndConfigRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(googleAuthRoutes, { prefix: "/api/v1" })
app.register(patientInsuranceRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(insuranceProviderRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(insuranceClaimRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(superAdminRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(cartRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(orgPermRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(platformConfigRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(communityRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(checkoutRoutes, { prefix: "/api/v1", redis: safeRedis })
app.register(deliveryRoutes, { prefix: "/api/v1" })
app.register(OrderRoutes, { prefix: "/api/v1" })


// Rate Limiter Hook against bots or DDoS attacks
app.addHook("onRequest", async (request, reply) => {
  if (!isRedisConnected) return; // skip if Redis is down
  try {
    const key = request.user ? request.user._id.toString() : request.ip;
    await rateLimiter.consume(key);
  } catch (rejRes) {
    reply.code(429).send({
      success: false,
      message: `Too Many Requests from ip ${request.ip} address`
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

// start server and database
const start = async () => {
  try {
    await app.listen({ port, host: '0.0.0.0' });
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
