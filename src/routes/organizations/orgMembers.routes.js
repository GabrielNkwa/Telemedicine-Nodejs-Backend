import * as orgMemControler from "../../controllers/organization/orgMember.controller.js";
import * as orgMembersSchema from "../../schemas/organization/orgMembers.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import {checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function organizationMemberRoutes(fastify, option) {
    const redis = option.redis;

    fastify.post("/organizations/:organization_id/members/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.createMemberSchema
    }, 
    async (request, reply) => {
        if (request.body.organization_id && request.body.organization_id !== request.params.organization_id) {
            return reply.code(400).send({ error: "organization_id must match the URL parameter" });
        }
        request.body.organization_id = request.params.organization_id;

        const result = await orgMemControler.createMember(request, reply);
        // Invalidate Redis cache for members list of this organization
        try {
            await redis.del(`org:${request.params.organization_id}:members`);
        } catch (err) {
            request.log.warn({ err, cacheKey: `org:${request.params.organization_id}:members` }, "Redis DEL failed");
        }
        return result;
    });

    // LIST Organization Members (cache enabled)
    fastify.get("/organizations/:organization_id/members/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.getMembersSchema
    }, async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:members`;

        let cachedMembers;
        try {
            cachedMembers = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedMembers) {
            request.log.debug({ cacheKey }, "Cache hit for organization members");
            return reply.code(200).send(JSON.parse(cachedMembers));
        }

        const members = await orgMemControler.getMembers(request, reply);
        if (reply.sent || !members) return;

        try {
            await redis.set(cacheKey, JSON.stringify(members), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return members;
    });

    // GET Organization Member by ID (cache enabled)
    fastify.get("/organizations/:organization_id/members/:user_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.getMemberByIdSchema
    }, async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:member:${request.params.user_id}`;

        let cachedMember;
        try {
            cachedMember = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedMember) {
            request.log.debug({ cacheKey }, "Cache hit for organization member");
            return reply.code(200).send(JSON.parse(cachedMember));
        }

        const member = await orgMemControler.getMemberById(request, reply);
        if (reply.sent || !member) return;

        try {
            await redis.set(cacheKey, JSON.stringify(member), "EX", 3600);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return member;
    });

    fastify.put("/organizations/:organization_id/members/:user_id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.updateMemberSchema
    }, 
    async (request, reply) => {
        const result = await orgMemControler.updateMember(request, reply);
        // Invalidate Redis cache for this member and members list of this organization
        try {
            await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
            await redis.del(`org:${request.params.organization_id}:members`);
        } catch (err) {
            request.log.warn({ err, cacheKey: `org:${request.params.organization_id}:members` }, "Redis DEL failed");
        }
        return result;
    });

    fastify.delete("/organizations/:organization_id/members/:user_id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.deleteMemberSchema
    }, 
    async (request, reply) => {
        const result = await orgMemControler.deleteMember(request, reply);
        // Invalidate Redis cache for this member and members list of this organization
        try {
            await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
            await redis.del(`org:${request.params.organization_id}:members`);
        } catch (err) {
            request.log.warn({ err, cacheKey: `org:${request.params.organization_id}:members` }, "Redis DEL failed");
        }
        return result;
    });

    fastify.put("/organizations/:organization_id/members/:user_id/permissions/add", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.updatePermissionsSchema 
    }, async (request, reply) => {
        const result = await orgMemControler.updatePermissions(request, reply);
        // Invalidate Redis cache for this member and members list of this organization
        try {
            await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
            await redis.del(`org:${request.params.organization_id}:members`);
        } catch (err) {           
            request.log.warn({ err, cacheKey: `org:${request.params.organization_id}:members` }, "Redis DEL failed");
        }
        return result;
    });

    fastify.put("/organizations/:organization_id/members/:user_id/permissions/remove", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.removePermissionsSchema 
    },  async (request, reply) => {
        const result = await orgMemControler.removePermissions(request, reply);
        // Invalidate Redis cache for this member and members list of this organization
        try {
            await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
            await redis.del(`org:${request.params.organization_id}:members`);
        } catch (err) {
            request.log.warn({ err, cacheKey: `org:${request.params.organization_id}:members` }, "Redis DEL failed");
        }
        return result;
    });
    
}
