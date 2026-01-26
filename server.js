// server.js
import 'dotenv/config';
import config from  './src/utils/config.js';
import Fastify from "fastify";
import connectToDB from "./src/database/db.js"
import jwtPlugin from './src/plugins/jwt.js';
import bcryptPlugin from './src/plugins/bcrypt.js';
import authRoutes from './src/routes/users/user.route.js';
import organizationRoutes from './src/routes/organizations/organization.route.js';


// create fastify app
const app = Fastify();

await app.register(jwtPlugin);
await app.register(bcryptPlugin);


app.register(authRoutes, { prefix: '/api' });
app.register(organizationRoutes, { prefix: "/api" });


// server port
const port = config.PORT || 3000;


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
