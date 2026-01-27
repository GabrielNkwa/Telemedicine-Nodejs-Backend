import 'dotenv/config';
import config from './src/utils/config.js';
import Fastify from "fastify";
import connectToDB from "./src/database/db.js";
import User from "./src/models/users/user.model.js";
import bcryptPlugin from './src/plugins/bcrypt.js';
import authRoutes from './src/routes/users/user.route.js';
import organizationRoutes from './src/routes/organizations/organization.route.js';
import multipart from "@fastify/multipart";
import fastifyCookie from "@fastify/cookie";
import fastifyJwt from "@fastify/jwt";
import jwt from "jsonwebtoken";

// Import your new modular communication service
import { initRealtimeComm } from './src/controllers/comms/comm.js';

const app = Fastify({ logger: true });
const JWT_SECRET = process.env.JWT_SECRET;

// Plugin Registrations
await app.register(fastifyJwt, { secret: JWT_SECRET });
await app.register(bcryptPlugin);
await app.register(multipart);
await app.register(fastifyCookie, { secret: JWT_SECRET, hook: "onRequest" });

// Authentication Decorator (for HTTP routes)
app.decorate("authenticate", async function (request, reply) {
  try {
    const token = request.cookies.token;
    if (!token) return reply.code(401).send({ success: false, message: "Unauthorized" });
    const decodedToken = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decodedToken.user_id).select("-password_hash");
    if (!user) return reply.code(404).send({ success: false, message: "User not found" });
    request.user = user;
  } catch (error) {
    return reply.code(500).send({ success: false, message: error.message });
  }
});

// Register Routes
app.register(authRoutes, { prefix: '/api' });
app.register(organizationRoutes, { prefix: "/api" });

const start = async () => {
  try {
    const port = config.PORT || 3000;
    await app.listen({ port });

    // Initialize Realtime Communication with the underlying server
    initRealtimeComm(app.server, app);

    app.log.info(`Server and Socket.io running on port ${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

connectToDB().then(start);