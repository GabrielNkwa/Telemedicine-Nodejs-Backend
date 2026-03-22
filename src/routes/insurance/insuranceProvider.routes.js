import * as ProviderController from "../../controllers/insurance/insuranceProvider.controller.js";
import * as insuranceProviderSchema from "../../schemas/insurance/insuranceProvider.schema.js"
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import { isOrgAdminOrSuperAdmin } from "../../middleware/isAdmin.middleware.js";
import  parseImageUpload from "../../middleware/imageUpload.middleware.js"

async function insuranceProviderRoutes(fastify, options) {
    const redis = options.redis;

    // CREATE (Admin only)
    fastify.post("/insurance/provider/create", {
        preHandler: [fastify.authenticate, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: insuranceProviderSchema.createProviderSchema
    }, async (request, reply) => {
        await parseImageUpload(request);
        const result = await ProviderController.createProvider(request, reply);
        // Invalidate cache only on successful creation (not on errors)
        if (reply.statusCode >= 200 && reply.statusCode < 300) {
            await redis.del("insurance:providers:list");
        }
        
        return result;
    });

    // LIST Providers (cache enabled)
    fastify.get("/insurance/providers/all", {
        preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
        schema: insuranceProviderSchema.listProvidersSchema
    }, async (request, reply) => {
        const cacheKey = "insurance:providers:list";

        // try cache first
        const cachedProviders = await redis.get(cacheKey)

        if (cachedProviders) {
            console.log("================ CACHED insurance providers ===============");
            console.log(JSON.parse(cachedProviders));
            return reply.code(200).send(JSON.parse(cachedProviders));
        }

        // else fetch from db
        const providers = await ProviderController.listProviders(request, reply)
        if (reply.sent || !providers) return;

        await redis.set(cacheKey, JSON.stringify(providers), "EX", 3600);
        console.log("============== DB insurance providers ==============");
        console.log(providers);

        return providers;
    });

    // GET Provider by ID
    fastify.get("/insurance/provider/:id", {
        preHandler: [fastify.authenticate, checkActiveRole, dataAccessLogger],
        schema: insuranceProviderSchema.getProviderSchema
    }, async (request, reply) => {
        const cacheKey = `insurance:provider:${request.params.id}`;
        const cachedProvider = await redis.get(cacheKey);
        if (cachedProvider) {
            console.log("=================== cached insurance provider")
            console.log(cachedProvider)
            return reply.code(200).send(JSON.parse(cachedProvider));
        }

        const provider = await ProviderController.getProvider(request, reply);
        if (reply.sent || !provider) return;
        console.log("=================== db insurance provider")
        console.log(provider)
        await redis.set(cacheKey, JSON.stringify(provider), "EX", 3600);
        return provider;
    });

    // UPDATE Provider (Admin only)
    fastify.put("/insurance/provider/:id/update", {
        preHandler: [fastify.authenticate, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: insuranceProviderSchema.updateProviderSchema
    }, async (request, reply) => {
        await parseImageUpload(request);
        await redis.del("insurance:providers:list");
        await redis.del(`insurance:provider:${request.params.id}`);
        return ProviderController.updateProvider(request, reply);
    });

    // DELETE Provider (Admin only)
    fastify.delete("/insurance/provider/:id/delete", {
        preHandler: [fastify.authenticate, checkActiveRole, isOrgAdminOrSuperAdmin, dataAccessLogger],
        schema: insuranceProviderSchema.deleteProviderSchema
    }, async (request, reply) => {
        await redis.del("insurance:providers:list");
        await redis.del(`insurance:provider:${request.params.id}`);
        return ProviderController.deleteProvider(request, reply);
    });
}

export default insuranceProviderRoutes;
