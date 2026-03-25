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
import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUI from "@fastify/swagger-ui";

import connectToDB from "./src/database/db.js";
import config from './src/utils/config.js';
import bcryptPlugin from './src/plugins/bcrypt.js';

import User from "./src/models/users/user.model.js";
import AuditLog from './src/models/auditAndCompliance/auditLogs.model.js';

// routes
import registerRoutes from './src/routes/index.routes.js'

import { initRealtimeComm } from './src/routes/comms/comms.route.js';

// Background Worker
import { emailWorker } from './src/jobs/emailQueue.js';

// Action map constant
import actionMap from "./src/constants/action.map.js";

// create fastify app with logger enabled
const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info' // use info in prod, trace shows debug, info, warn, error, fatal
  }
});

const JWT_SECRET = process.env.JWT_SECRET;

// Create Redis Client with error handling and retry limits
export const redisClient = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  enableOfflineQueue: false,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000); // Max delay of 2 seconds
    if (times > 10) {
      // Stop retrying after 10 attempts (roughly 11 seconds of total retries)
      return null;
    }
    return delay;
  }
});
export let isRedisConnected = false;
let redisConnectionAttempts = 0;

// Handle Redis connection
redisClient.on('connect', () => {
  isRedisConnected = true;
  redisConnectionAttempts = 0;
  app.log.info('Redis connected successfully');
});

redisClient.on('error', (err) => {
  isRedisConnected = false;
  redisConnectionAttempts++;
  // Only log error on first attempt and every 10 attempts after to reduce spam
  if (redisConnectionAttempts === 1 || redisConnectionAttempts % 10 === 0) {
    app.log.error(`Redis connection error (attempt ${redisConnectionAttempts}): ${err.message}. Rate limiting and session caching will be disabled.`);
  }
});

redisClient.on('close', () => {
  isRedisConnected = false;
  app.log.warn('Redis connection closed');
});

// Register plugins
await app.register(fastifyJwt, { secret: process.env.JWT_SECRET });
await app.register(bcryptPlugin);
await app.register(helmet, { contentSecurityPolicy: false });
await app.register(multipart, {
  limits: { fileSize: 5 * 1024 * 1024 },
  // attachFieldsToBody: true
});// 5 MB
await app.register(fastifyCookie, { secret: process.env.JWT_SECRET, hook: "onRequest" });
await app.register(fastifyCors, {
  origin: (origin, callback) => {
    // Allow requests from FRONTEND_URL (mobile), APP_URL (web), and localhost origins in development
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      process.env.APP_URL,
      process.env.MOBILE_APP_URL,
    ].filter(Boolean);
    
    console.log(`[CORS] Incoming request from origin: ${origin}`);
    console.log(`[CORS] Allowed origins: ${JSON.stringify(allowedOrigins)}`);
    console.log(`[CORS] NODE_ENV: ${process.env.NODE_ENV}`);
    
    // In development, allow any localhost origin
    if (process.env.NODE_ENV === 'development') {
      const isLocalhost = !origin || origin.includes('localhost') || origin.includes('127.0.0.1');
      console.log(`[CORS] Is localhost in dev: ${isLocalhost}`);
      if (isLocalhost) {
        return callback(null, true);
      }
    }
    
    if (allowedOrigins.includes(origin)) {
      console.log(`[CORS] ✓ Origin allowed (in allowedOrigins)`);
      callback(null, true);
    } else {
      console.log(`[CORS] ✗ Origin NOT allowed`);
      callback(new Error('Not allowed by CORS'));
    }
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
      { url: process.env.API_BASE_URL || "http://localhost:3000/api/v1" }
    ]
  }
});

await app.register(fastifySwaggerUI, {
  routePrefix: "/api/v1/docs",   // URL where docs will be available
  uiConfig: {
    docExpansion: "list", // expand endpoints list
    deepLinking: false
  },
  staticCSP: true,
  transformStaticCSP: (header) => header
});

// Rate Limiter setup (only when Redis is available)
let rateLimiter = null;

const initializeRateLimiter = () => {
  if (isRedisConnected) {
    rateLimiter = new RateLimiterRedis({
      storeClient: redisClient,
      keyPrefix: "middleware",
      points: 10, // 10 requests
      duration: 60 // per 60 seconds by user id or IP
    });
  }
};

initializeRateLimiter();

// fastify.authenticate method
app.decorate("authenticate", async function (request, reply) {
  try {
    const origin = request.headers.origin;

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
      return reply.code(401).send({
        success: false,
        message: "Unauthorized: No token provided"
      });
    }

    // Verify JWT
    const decodedToken = jwt.verify(token, JWT_SECRET);

    // ✅ Check Redis to ensure token is still active (if Redis is available)
    if (isRedisConnected) {
      const activeToken = await redisClient.get(`session:${decodedToken.user_id}`);
      if (!activeToken || activeToken !== token) {
        return reply.code(401).send({
          success: false,
          message: "Session expired or invalidated"
        });
      }
    } else {
      app.log.warn('Redis unavailable: skipping session token validation');
    }

    // Find user in DB
    const user = await User.findById(decodedToken.user_id)
      .select("-password_hash")
      .populate("profile");
    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "Invalid or expired token"
      });
    }

    // Attach user to request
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
await registerRoutes(app, redisClient);

// Custom error handler for schema validation errors
app.setErrorHandler((error, request, reply) => {
  app.log.error({ 
    message: error.message,
    statusCode: error.statusCode,
    validation: error.validation,
    errors: error.errors,
    url: request.url,
    method: request.method,
    body: request.body
  }, '[Error Handler] Error caught');
  
  // Handle JSON schema validation errors (Fastify sends them with validation array)
  if (error.validation) {
    app.log.error({ validation: error.validation }, '[Validation Error] Schema validation failed');
    return reply.code(422).send({
      error: 'Validation Error',
      validationErrors: error.validation,
      message: error.message
    });
  }
  
  // Handle errors array (another format for validation errors)
  if (error.errors && Array.isArray(error.errors)) {
    app.log.error({ errors: error.errors }, '[Errors Array] Validation errors found');
    return reply.code(422).send({
      error: 'Validation Error',
      errors: error.errors,
      message: error.message
    });
  }
  
  // Handle other errors
  if (error.statusCode >= 400) {
    app.log.error({ message: error.message, statusCode: error.statusCode }, '[HTTP Error]');
    return reply.code(error.statusCode).send({
      error: error.message || 'Internal Server Error'
    });
  }
  
  // Default error
  app.log.error({ message: error.message, stack: error.stack }, '[Unhandled Error]');
  reply.code(500).send({
    error: 'Internal Server Error',
    message: error.message
  });
});

// Rate Limiter Hook against bots or DDoS attacks (gracefully skipped if Redis unavailable)
app.addHook("onRequest", async (request, reply) => {
  try {
    if (!isRedisConnected || !rateLimiter) {
      return; // Skip rate limiting if Redis is unavailable
    }
    const key = request.user ? request.user._id.toString() : request.ip;
    await rateLimiter.consume(key);
  } catch (rejRes) {
    if (rejRes.statusCode === 429) {
      reply.code(429).send({
        success: false,
        message: `Too Many Requests from ip ${request.ip} address`
      });
    }
  }
});

app.addHook("onResponse", async (request, reply) => {
  try {
    const userId = request.user ? request.user._id : null;
    let userName = "User";

    if (request.user?.profile) {
      const firstName = request.user.profile.first_name || "";
      const lastName = request.user.profile.last_name || "";
      userName = `${firstName} ${lastName}`.trim() || "User";
    }

    const userAgent = request.headers["user-agent"] || "Unknown";
    const ip = request.ip || request.headers["x-real-ip"];

    // Normalize dynamic params with routerPath
    const routePath = request.routerPath || request.url;
    const key = `${routePath}:${request.method}`;
    const mappedAction = actionMap[key];
    const action = mappedAction ? `${userName} ${mappedAction}` : null;

    await AuditLog.create({
      user_id: userId,
      access_method: request.method,
      accessed_url: request.url,       // raw URL with IDs
      ip_address: ip,
      user_agent: userAgent,
      success: reply.statusCode < 400,
      failure_reason: reply.statusCode >= 400 ? reply.statusMessage : null,
      action,
    });

    app.log.info(
      { statusCode: reply.statusCode, url: request.url, action },
      "Audit log saved"
    );
  } catch (err) {
    app.log.error("Failed to save audit log", err);
  }
});

// server port
const port = config.PORT;

const start = async () => {
  try {
    await connectToDB();

    // Initialize rate limiter once Redis connection status is determined
    setTimeout(() => {
      if (isRedisConnected) {
        initializeRateLimiter();
        app.log.info('Rate limiter initialized with Redis');
      } else {
        app.log.warn('Rate limiter disabled: Redis not available');
      }
    }, 1000);

    // Start email worker with error handling
    emailWorker.on('completed', job => {
      app.log.info(`Email job ${job.id} completed`);
    });
    
    emailWorker.on('failed', (job, err) => {
      app.log.error(`Email job ${job?.id} failed: ${err.message}`);
    });

    emailWorker.on('error', (err) => {
      app.log.error(`Email worker error: ${err.message}`);
    });
    
    // Attach Socket.IO to Fastify’s underlying server
    const io = initRealtimeComm(app.server, app);
    app.decorate("io", io);

    // Let Fastify create its own server
    const address = await app.listen({ port, host: "0.0.0.0" });
    app.log.info(`Server running at ${address}`);

  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();

