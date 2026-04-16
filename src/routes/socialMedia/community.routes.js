// src/routes/socialMedia/community.routes.js

import {
    createCommunity,
    getCommunities,
    getMyCommunities,
    joinCommunity,
    leaveCommunity
} from "../../controllers/socialMedia/community.controller.js";
import * as communitySchema from "../../schemas/socialMedia/community.schema.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";

export default async function communityRoutes(fastify, options) {
    const redis = options.redis;

    // Create a new community
    fastify.post("/communities/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: communitySchema.createCommunitySchema
    }, async (request, reply) => {
        const result = await createCommunity(request, reply);
        if (reply.statusCode === 201) {
            try {
                await redis.del("communities:all");
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed after community creation");
            }
        }
        return result;
    });

    // List communities (cache enabled)
    fastify.get("/communities/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: communitySchema.getCommunitiesSchema
    }, async (request, reply) => {
        const queryKeys = Object.keys(request.query || {});
        const isSearch = queryKeys.includes("search") || queryKeys.includes("type");

        if (isSearch) {
            return await getCommunities(request, reply);
        }

        const cacheKey = "communities:all";
        let cached;
        try {
            cached = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cached) {
            return reply.code(200).send(JSON.parse(cached));
        }

        const result = await getCommunities(request, reply);
        if (reply.sent || !result) return;

        try {
            await redis.set(cacheKey, JSON.stringify(result), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }

        return result;
    });

    // Get user's communities
    fastify.get("/communities/my", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, async (request, reply) => {
        return await getMyCommunities(request, reply);
    });

    // Join a community
    fastify.post("/communities/:id/join", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: communitySchema.joinCommunitySchema
    }, async (request, reply) => {
        return await joinCommunity(request, reply);
    });

    // Leave a community
    fastify.post("/communities/:id/leave", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, async (request, reply) => {
        return await leaveCommunity(request, reply);
    });
}
