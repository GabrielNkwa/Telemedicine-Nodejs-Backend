// server.js
import 'dotenv/config';
import config from './src/utils/config.js';
import Fastify from "fastify";
import connectToDB from "./src/database/db.js";
import User from "./src/models/users/user.model.js";
import bcryptPlugin from './src/plugins/bcrypt.js';
import multipart from "@fastify/multipart";
import fastifyCookie from "@fastify/cookie";
import fastifyJwt from "@fastify/jwt";
import jwt from "jsonwebtoken"

import authRoutes from './src/routes/users/user.route.js';
import organizationRoutes from './src/routes/organizations/organization.route.js';
import emailRoutes from './src/routes/email/email.routes.js';
import smsRoutes from './src/routes/sms/sms.routes.js';

// import { initRealtimecomm } from './src/services'

// create fastify app with logger enabled
const app = Fastify({ logger: true });
const JWT_SECRET = process.env.JWT_SECRET;

// Register plugins
await app.register(fastifyJwt, { secret: process.env.JWT_SECRET});
await app.register(bcryptPlugin);
await app.register(multipart, {
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB
  }
});
await app.register(fastifyCookie, {
  secret: process.env.JWT_SECRET,
  hook: "onRequest"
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


// Register routes
app.register(authRoutes, { prefix: "/api/v1" });
app.register(emailRoutes, {prefix: "/api/v1"});
app.register(organizationRoutes, { prefix: "/api/v1" });
app.register(smsRoutes, { prefix: "/api/v1" });

// Add request/response logging hooks
app.addHook("onRequest", async (req, reply) => {
  app.log.info({ method: req.method, url: req.url }, "Incoming request");
});

app.addHook("onResponse", async (req, reply) => {
  app.log.info({ statusCode: reply.statusCode, url: req.url }, "Response sent");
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
