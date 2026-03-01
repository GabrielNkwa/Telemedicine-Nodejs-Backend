import { googleAuth } from "../../controllers/user/googleOAuth.controller.js";

export default async function googleAuthRoutes(fastify, opts) {
    fastify.post("/auth/google", googleAuth);
}
