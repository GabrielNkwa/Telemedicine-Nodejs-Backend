// routes/organization.route.js
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  verifyOrganization,
  getUserOrganisations,
  deleteOrganization
} from "../../controllers/organization/organization.controller.js";
import *  as organizationSchema from "../../schemas/organization/organization.schema.js"
import parseImageUpload from "../../middleware/imageUpload.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import Organization from "../../models/organizations/organization.model.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";

async function invalidateOrganizationCaches(redis) {
  const stream = redis.scanStream({ match: "organizations:list:*" });
  const keys = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(keys);
  }
}

export default async function organizationRoutes(fastify, option) {
    const redis = option.redis

    fastify.post("/organization/create", { 
        preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
        preValidation: [parseImageUpload],
        schema: organizationSchema.createOrganizationSchema 
    },
    async (request, reply) => {
        const result = await createOrganization(request, reply);
        
        try {
            await redis.del(`organizations:all`);
            await redis.del(`user:${request.user._id}:organizations`);
            await invalidateOrganizationCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed during organization create");
        }
        
        return result;
    });

    // LIST Organizations (cache enabled)
    fastify.get("/organizations/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: organizationSchema.listOrganizationsSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
            .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        // Skip cache if it's a search query
        if (isSearch) {
            const organizations = await getOrganizations(request, reply);
            request.log.debug("Cache skipped due to search query, fetched from DB");
            return organizations;
        }

        // Build cache key based on query params
        const filterKey = queryEntries.length > 0
            ? queryEntries
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
                .join("|")
            : "all";
        const cacheKey = `organizations:list:${filterKey}`;

        let cachedOrgs;
        try {
            cachedOrgs = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedOrgs) {
            request.log.debug({ cacheKey }, "Cache hit for organizations list");
            return reply.code(200).send(JSON.parse(cachedOrgs));
        }

        const organizations = await getOrganizations(request, reply);
        if (reply.sent || !organizations) return;

        try {
            await redis.set(cacheKey, JSON.stringify(organizations), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return organizations;
    });

    // GET User Organizations (cache enabled)
    fastify.get("/organizations/user", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: organizationSchema.getUserOrganizationsSchema
    }, async (request, reply) => {
        const cacheKey = `user:${request.user._id}:organizations`;

        let cachedOrgs;
        try {
            cachedOrgs = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedOrgs) {
            request.log.debug({ cacheKey }, "Cache hit for user organizations");
            return reply.code(200).send(JSON.parse(cachedOrgs));
        }

        const organizations = await getUserOrganisations(request, reply);
        if (reply.sent || !organizations) return;

        try {
            await redis.set(cacheKey, JSON.stringify(organizations), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return organizations;
    });

    // GET Organization by ID (cache enabled)
    fastify.get("/organizations/:id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: organizationSchema.getOrganizationByIdSchema
    }, async (request, reply) => {
        const cacheKey = `organization:${request.params.id}`;

        let cachedOrg;
        try {
            cachedOrg = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedOrg) {
            request.log.debug({ cacheKey }, "Cache hit for organization");
            return reply.code(200).send(JSON.parse(cachedOrg));
        }

        const organization = await getOrganizationById(request, reply);
        if (reply.sent || !organization) return;

        try {
            await redis.set(cacheKey, JSON.stringify(organization), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return organization;
    });

    fastify.put("/organizations/:id/update", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: organizationSchema.updateOrganizationSchema 
    },
    async (request, reply) => {
        const result = await updateOrganization(request, reply);

        if (reply.statusCode < 400) {
            try {
                const org = await Organization.findOne(
                    { _id: request.params.id },
                    "created_by"
                );
                if (org?.created_by) {
                    try {
                        await redis.del(`user:${org.created_by}:organizations`);
                    } catch (err) { 
                        request.log.warn({ err }, "Redis DEL failed for user organizations");
                    }
                }
                await redis.del(`organization:${request.params.id}`);
                await redis.del(`organizations:all`);
                await invalidateOrganizationCaches(redis);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed during organization update");
            }
        }
        return result;
        
    });

    fastify.put("/organizations/:id/verify", { 
        preHandler: [
            fastify.authenticate, 
            checkUserProfile,
            checkAdminRole,
            dataAccessLogger
        ],
        schema: organizationSchema.verifyOrganizationSchema 
    }, 
    async (request, reply) => {
        const result = await verifyOrganization(request, reply);
        const org = await Organization.findOne({ _id: request.params.id }, "created_by");
        
        if (org?.created_by) {
            try {
                await redis.del(`user:${org.created_by}:organizations`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for user organizations");
            }
        }
        try {
            await redis.del(`organization:${request.params.id}`);
            await redis.del(`organizations:all`);
            await invalidateOrganizationCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed during organization verification");
        }
        
        return result;
    });

    fastify.delete("/organizations/:id", { 
        preHandler: [
            fastify.authenticate,
            checkUserProfile,
            checkAdminRole,
            dataAccessLogger
        ],
        schema: organizationSchema.deleteOrganizationSchema 
    }, 
    async (request, reply) => {
        const org = await Organization.findOne({ _id: request.params.id }, "created_by");
        const result = await deleteOrganization(request, reply);
        
        if (org?.created_by) {
            try {
                await redis.del(`user:${org.created_by}:organizations`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for user organizations");
            }
        }
        try {
            await redis.del(`organization:${request.params.id}`);
            await redis.del(`organizations:all`);
            await invalidateOrganizationCaches(redis);
        } catch (err) {
            request.log.warn({ err }, "Redis DEL failed during organization deletion");
        }
        
        return result;
    });
}