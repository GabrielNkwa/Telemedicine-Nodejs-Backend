import * as contactUsController from "../../controllers/support/contactUs.controller.js";
import * as contactUsSchema from "../../schemas/support/contactUs.schema.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import parseImageUpload from "../../middleware/imageUpload.middleware.js"
import checkAdminRole from "../../middleware/isAdmin.middleware.js"

export default async function contactUsRoutes(fastify, options) {
    const redis = options.redis;

    //========== LIST ContactUs (User’s own requests) ============
    fastify.get("/contactus/all/get", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.getContactUsSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
        .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        if (isSearch) {
            const result = await contactUsController.getContactUs(request, reply);
            request.log.debug("Cache skipped due to search query, fetched from DB");
            return result;
        }

        const filterKey = queryEntries.length > 0
        ? queryEntries
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
            .join("|")
        : "all";

        let version = "0";
        try {
            version = (await redis.get("contactus:list:version")) || "0";
        } catch (err) {
            request.log.warn({ err }, "Redis version lookup failed, using default cache namespace");
        }

        const cacheKey = `contactus:list:v${version}:${request.user._id}:${filterKey}`;

        let cachedData;
        try {
        cachedData = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedData) {
        request.log.debug({ cacheKey }, "Cache hit for contactUs list");
        return reply.code(200).send(JSON.parse(cachedData));
        }

        const result = await contactUsController.getContactUs(request, reply);
        if (reply.sent || !result) return;

        try {
        await redis.set(cacheKey, JSON.stringify(result), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return result;
    });

    //========== GET ContactUs by ID ============
    fastify.get("/contactus/:id/get", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.getContactUsByIdSchema
    }, async (request, reply) => {
        const cacheKey = `contactus:${request.user._id}:${request.params.id}`;

        let cachedItem;
        try {
        cachedItem = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedItem) {
        request.log.debug({ cacheKey }, "Cache hit for contactUs by ID");
        return reply.code(200).send(JSON.parse(cachedItem));
        }

        const result = await contactUsController.getContactUsById(request, reply);
        if (reply.sent || !result) return;

        try {
        await redis.set(cacheKey, JSON.stringify(result), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return result;
    });

    //========== CREATE ContactUs (invalidate list cache) ============
    fastify.post("/contactus/create", {
        preHandler: [fastify.authenticate, checkActiveRole ],
        onResponse: [dataAccessLogger],
        preValidation: [parseImageUpload],
        schema: contactUsSchema.createContactUsSchema
    }, async (request, reply) => {
        const result = await contactUsController.createSupportRequest(request, reply);
        if (result?.success) {
        try {
            await redis.incr("contactus:list:version");
            request.log.debug("ContactUs list cache namespace bumped after create");
        } catch (err) {
            request.log.warn({ err }, "Redis version bump failed after create");
        }
        }
        return result;
    });

    //========== ADMIN: Assign Support Staff ============
    fastify.put("/contactus/:id/assign", {
        preHandler: [fastify.authenticate, checkAdminRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.assignSupportStaffSchema
    }, async (request, reply) => {
        const result = await contactUsController.assignSupportStaff(request, reply);
        if (result?.success) {
            // Invalidate the original user's cache
            const creatorId = result.data?.created_by;
        try {
            await redis.incr("contactus:list:version");
            await redis.incr("contactus:assigned:list:version");
            if (creatorId) {
                await redis.del(`contactus:${creatorId}:${request.params.id}`);
            }
            request.log.debug("Cache namespace bumped and item cache invalidated after assign staff");
        } catch (err) {
            request.log.warn({ err }, "Redis invalidation failed after assign staff");
        }
        }
        return result;
    });

    //========== ADMIN/SUPPORT STAFF: Get Assigned Requests ============
    fastify.get("/contactus/assigned/all/get", {
        preHandler: [fastify.authenticate, checkAdminRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.getAssignedSupportRequestsSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
        .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        if (isSearch) {
        const result = await contactUsController.getAssignedSupportRequests(request, reply);
        request.log.debug("Cache skipped due to search query, fetched from DB");
        return result;
        }

        const filterKey = queryEntries.length > 0
        ? queryEntries
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
            .join("|")
        : "all";

        let version = "0";
        try {
        version = (await redis.get("contactus:assigned:list:version")) || "0";
        } catch (err) {
        request.log.warn({ err }, "Redis version lookup failed, using default cache namespace");
        }

        const cacheKey = `contactus:assigned:list:v${version}:${request.user._id}:${filterKey}`;

        let cachedData;
        try {
        cachedData = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedData) {
        request.log.debug({ cacheKey }, "Cache hit for assigned contactUs list");
        return reply.code(200).send(JSON.parse(cachedData));
        }

        const result = await contactUsController.getAssignedSupportRequests(request, reply);
        if (reply.sent || !result) return;

        try {
        await redis.set(cacheKey, JSON.stringify(result), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return result;
    });

    //========== ADMIN/SUPPORT STAFF: Get Assigned Request by ID ============
    fastify.get("/contactus/assigned/:id/get", {
        preHandler: [fastify.authenticate, checkAdminRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.getAssignedSupportByIdSchema
    }, async (request, reply) => {
        const cacheKey = `contactus:assigned:${request.params.id}:${request.user._id}`;

        let cachedItem;
        try {
        cachedItem = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedItem) {
        request.log.debug({ cacheKey }, "Cache hit for assigned contactUs by ID");
        return reply.code(200).send(JSON.parse(cachedItem));
        }

        const result = await contactUsController.getAssignedSupportById(request, reply);
        if (reply.sent || !result) return;

        try {
        await redis.set(cacheKey, JSON.stringify(result), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return result;
    });

    //========== ADMIN/SUPPORT STAFF: Update Progress ============
    fastify.put("/contactus/:id/progress/update", {
        preHandler: [fastify.authenticate, checkAdminRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.updateSupportProgressSchema
    }, async (request, reply) => {
        const result = await contactUsController.updateSupportProgress(request, reply);
        if (result?.success) {
            try {
                const creatorId = result.data?.created_by;
                const assigneeId = result.data?.assigned_to;
                await redis.incr("contactus:assigned:list:version");
                await redis.incr("contactus:list:version");
                if (assigneeId) {
                await redis.del(`contactus:assigned:${request.params.id}:${assigneeId}`);
                }
                if (creatorId) {
                await redis.del(`contactus:${creatorId}:${request.params.id}`);
                }
                request.log.debug("Cache namespace bumped and item cache invalidated after progress update");
            } catch (err) {
                request.log.warn({ err }, "Redis invalidation failed after progress update");
            }
        }
        return result;
    });

    //========== ADMIN/SUPPORT STAFF: Resolve Support Issue ============
    fastify.put("/contactus/:id/resolve", {
        preHandler: [fastify.authenticate, checkAdminRole],
        onResponse: [dataAccessLogger],
        schema: contactUsSchema.resolveSupportIssueSchema
    }, async (request, reply) => {
                const result = await contactUsController.resolveSupportIssue(request, reply);
        if (result?.success) {
            try {
                const creatorId = result.data?.created_by;
                const assigneeId = result.data?.assigned_to;
                await redis.incr("contactus:assigned:list:version");
                await redis.incr("contactus:list:version");
                if (assigneeId) {
                await redis.del(`contactus:assigned:${request.params.id}:${assigneeId}`);
                }
                if (creatorId) {
                await redis.del(`contactus:${creatorId}:${request.params.id}`);
                }
                request.log.debug("Cache namespace bumped and item cache invalidated after resolve");
            } catch (err) {
                request.log.warn({ err }, "Redis invalidation failed after resolve");
            }
        }

        return result;
    });

}