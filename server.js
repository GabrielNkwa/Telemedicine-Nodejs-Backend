// server.js
import 'dotenv/config';
import config from './src/utils/config.js';
import Fastify from "fastify";
import connectToDB from "./src/database/db.js";
import jwtPlugin from './src/plugins/jwt.js';
import bcryptPlugin from './src/plugins/bcrypt.js';
import authRoutes from './src/routes/users/user.route.js';
import organizationRoutes from './src/routes/organizations/organization.route.js';
import multipart from "@fastify/multipart";


// create fastify app with logger enabled
const app = Fastify({ logger: true });


// Register plugins
await app.register(jwtPlugin);
await app.register(bcryptPlugin);
await app.register(multipart);

// Register routes
app.register(authRoutes, { prefix: '/api' });
app.register(organizationRoutes, { prefix: "/api" });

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
