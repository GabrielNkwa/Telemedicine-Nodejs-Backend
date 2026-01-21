// server.js
import "dotenv/config";
import Fastify from "fastify";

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

// start server
const start = async () => {
  try {
    await app.listen({ port });
    console.log(`Server is running on port ${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
