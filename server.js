// server.js
import "dotenv/config";
import Fastify from "fastify";
import connectToDB from "./src/database/db.js"

// create fastify app
const app = Fastify({
  logger: true 
});

// server port
const port = process.env.PORT || 3000;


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
