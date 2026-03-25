import * as ProviderController from "../../controllers/insurance/insuranceProvider.controller.js";
import * as insuranceProviderSchema from "../../schemas/insurance/insuranceProvider.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import { isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js";
import  parseImageUpload from "../../middleware/imageUpload.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";

async function invalidateProviderListCaches(redis) {
  const stream = redis.scanStream({ match: "insurance:providers:list:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

async function insuranceProviderRoutes(fastify, options) {
    const redis = options.redis;

    // CREATE (Admin only)
    fastify.post("/insurance/provider/create", {
        preHandler: [fastify.authenticate, checkAdminRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: insuranceProviderSchema.createProviderSchema
    }, async (request, reply) => {
        const result = await ProviderController.createProvider(request, reply);
        // Invalidate cache only on successful creation (not on errors)
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await invalidateProviderListCaches(redis);
                await redis.del(`insurance:provider:${result._id}`)
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during provider creation");
            }
        }
        
        return result;
    });

    // LIST Providers (cache enabled)
    fastify.get("/insurance/providers/all", {
        preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
        schema: insuranceProviderSchema.listProvidersSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
            .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        // Skip cache if it's a search query
        if (isSearch) {
            const providers = await ProviderController.listProviders(request, reply);
            request.log.debug("Cache skipped due to search query, fetched from DB");
            return providers;
        }

        // Build cache key based on query params
        const filterKey = queryEntries.length > 0
            ? queryEntries
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
                .join("|")
            : "all";
        const cacheKey = `insurance:providers:list:${filterKey}`;

        let cachedProviders;
        try {
            cachedProviders = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedProviders) {
            request.log.debug({ cacheKey }, "Cache hit for insurance providers list");
            return reply.code(200).send(JSON.parse(cachedProviders));
        }

        const providers = await ProviderController.listProviders(request, reply);
        if (reply.sent || !providers) return;

        try {
            await redis.set(cacheKey, JSON.stringify(providers), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return providers;
    });

    // GET Provider by ID (cache enabled)
    fastify.get("/insurance/provider/:id", {
        preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
        schema: insuranceProviderSchema.getProviderSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:provider:${request.params.id}`;

        let cachedProvider;
        try {
            cachedProvider = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedProvider) {
            request.log.debug({ cacheKey }, "Cache hit for insurance provider");
            return reply.code(200).send(JSON.parse(cachedProvider));
        }

        const provider = await ProviderController.getProvider(request, reply);
        if (reply.sent || !provider) return;

        try {
            await redis.set(cacheKey, JSON.stringify(provider), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return provider;
    });

    // UPDATE Provider (Admin only)
    fastify.put("/insurance/provider/:id/update", {
        preHandler: [fastify.authenticate, checkAdminRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: insuranceProviderSchema.updateProviderSchema
    }, async (request, reply) => {
        const result = await ProviderController.updateProvider(request, reply);
        
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await invalidateProviderListCaches(redis);
                await redis.del(`insurance:provider:${request.params.id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during provider update");
            }
        }
        
        return result;
    });

    // DELETE Provider (Admin only)
    fastify.delete("/insurance/provider/:id/delete", {
        preHandler: [fastify.authenticate, checkAdminRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: insuranceProviderSchema.deleteProviderSchema
    }, async (request, reply) => {
        const result = await ProviderController.deleteProvider(request, reply);
        
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            try {
                await invalidateProviderListCaches(redis);
                await redis.del(`insurance:provider:${request.params.id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during provider deletion");
            }
        }
        
        return result;
    });
}

export default insuranceProviderRoutes;
