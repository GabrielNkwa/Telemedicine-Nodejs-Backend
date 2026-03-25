import { appleAuth } from "../../controllers/apple/appleOauth.controller.js";
import * as appleAuthSchema from "../../schemas/apple/apple.schema.js"

export default async function appleAuthRoutes(fastify) {
    fastify.post("/auth/apple", {
        schema: appleAuthSchema.appleAuthSchema
    }, appleAuth);
}