import { googleAuth } from "../../controllers/google/googleOAuth.controller.js";
import * as googleAuthSchema from "../../schemas/google/google.schema.js"

export default async function googleAuthRoutes(fastify, opts) {
    fastify.post("/auth/google", {
        schema: googleAuthSchema.googleAuthSchema
    }, googleAuth);
}
