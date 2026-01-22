// server.js
import config from  './src/utils/config.js';
import Fastify from "fastify";
import connectToDB from "./src/database/db.js"
import jwtPlugin from './src/plugins/jwt.js';
import bcryptPlugin from './src/plugins/bcrypt.js';
import authRoutes from './src/routes/users/auth.js';
import userProfileRoutes from './src/routes/users/userProfile.js';
import userRoleRoutes from './src/routes/users/userRole.js';
import adminProfileRoutes from './src/routes/users/adminProfile.js';







// create fastify app
const app = Fastify();

await app.register(jwtPlugin);
await app.register(bcryptPlugin);
await app.register(authRoutes);
await app.register(userProfileRoutes);
await app.register(userRoleRoutes);
await app.register(adminProfileRoutes);



// server port
const port = config.PORT || 3000;


// Example route
app.get("/", async (req, reply) => {
  return "Hello World!";
});


// start server and database
const start = async () => {
  try {
    await app.listen({ port }); 
    console.log(`Server running on port ${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

connectToDB().then(start).catch(err => {
  console.error("Failed to connect to DB", err);
  process.exit(1);
});
