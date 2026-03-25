import * as suggestImpController from "../../controllers/support/suggestImp.controller.js";
import * as suggestionSchema from "../../schemas/support/suggestImp.schema.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import {checkActiveRole} from "../../middleware/roleStatus.middleware.js";

export default async function suggestionRoutes(fastify, options) {
    const redis = options.redis;
    
    //========== LIST Suggestions ============
    fastify.get("/suggestions/all/get", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: suggestionSchema.getSuggestionsSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
        .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        if (isSearch) {
        const suggestions = await suggestImpController.getSuggestions(request, reply);
        request.log.debug("Cache skipped due to search query, fetched from DB");
        return suggestions;
        }

        const filterKey = queryEntries.length > 0
        ? queryEntries
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
            .join("|")
        : "all";
        
        let version = "0";
        try {
            version = (await redis.get("suggestions:list:version")) || "0";
        } catch (err) {
            request.log.warn({ err }, "Redis version lookup failed, using default cache namespace");
        }

        const cacheKey = `suggestions:list:v${version}:${filterKey}`;

        let cachedSuggestions;
        try {
        cachedSuggestions = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedSuggestions) {
        request.log.debug({ cacheKey }, "Cache hit for suggestions list");
        return reply.code(200).send(JSON.parse(cachedSuggestions));
        }

        const suggestions = await suggestImpController.getSuggestions(request, reply);
        if (reply.sent || !suggestions) return;

        try {
        await redis.set(cacheKey, JSON.stringify(suggestions), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return suggestions;
    });

    //========== GET Suggestion by ID ============
    fastify.get("/suggestions/:id/get", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: suggestionSchema.getSuggestionByIdSchema
    }, async (request, reply) => {
        const cacheKey = `suggestion:${request.params.id}`;

        let cachedSuggestion;
        try {
        cachedSuggestion = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedSuggestion) {
        request.log.debug({ cacheKey }, "Cache hit for suggestion by ID");
        return reply.code(200).send(JSON.parse(cachedSuggestion));
        }

        const suggestion = await suggestImpController.getSuggestionById(request, reply);
        if (reply.sent || !suggestion) return;

        try {
        await redis.set(cacheKey, JSON.stringify(suggestion), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return suggestion;
    });

    //========== CREATE Suggestion (invalidate list cache) ============
    fastify.post("/suggestions/create", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: suggestionSchema.createSuggestionSchema
    }, async (request, reply) => {
        const result = await suggestImpController.createSuggestion(request, reply);
        if (result?.success) {
            try {
            // Bump the list cache namespace version instead of scanning/deleting
            await redis.incr("suggestions:list:version");
            request.log.debug("Suggestion list cache namespace bumped after create");
            } catch (err) {
            request.log.warn({ err }, "Redis version bump failed after create");
            }
        }
        return result;
    });

    //========== UPDATE Suggestion Status (invalidate list + item cache) ============
    fastify.put("/suggestions/:id/status/update", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: suggestionSchema.updateSuggestionStatusSchema
    }, async (request, reply) => {
        const result = await suggestImpController.updateSuggestionStatus(request, reply);
        if (result?.success) {
            try {
            // Bump the list cache namespace version
            await redis.incr("suggestions:list:version");
            // Invalidate specific suggestion cache
            await redis.del(`suggestion:${request.params.id}`);
            request.log.debug("Cache namespace bumped and item cache invalidated after status update");
            } catch (err) {
            request.log.warn({ err }, "Redis invalidation failed after update");
            }
        }
        return result;
    });

}

