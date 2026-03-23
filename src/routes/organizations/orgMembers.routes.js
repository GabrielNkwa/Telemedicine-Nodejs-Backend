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
        // Invalidate Redis cache for members list of this organization
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.createMember(request, reply);
    });

    fastify.get("/organizations/:organization_id/members/all", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.getMembersSchema
    }, 
    async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:members`;
        
        // Check Redis cache first
        const cachedMembers = await redis.get(cacheKey);
        if (cachedMembers) {
            console.log("========== Cache HIT: members from database ==========");
            console.log(JSON.parse(cachedMembers));
            return reply.send(JSON.parse(cachedMembers));
        }

        // If not in cache, fetch from database
        const members = await orgMemControler.getMembers(request, reply);
        if (reply.sent) return;
        console.log("========== DB HIT: members from database ==========");
        console.log(members);
        // Store in Redis cache for future requests (1 hour expiration)
        await redis.set(cacheKey, JSON.stringify(members), 'EX', 3600);
        return members;
    });

    fastify.get("/organizations/:organization_id/members/:user_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.getMemberByIdSchema
    }, 
    async (request, reply) => {
        const cacheKey = `org:${request.params.organization_id}:member:${request.params.user_id}`
        // Check Redis cache first
        const cachedMember = await redis.get(cacheKey);
        if (cachedMember) {
            console.log("========== Cache HIT: member from database ==========");
            console.log(JSON.parse(cachedMember));
            return reply.send(JSON.parse(cachedMember));
        }
        
        // If not in cache, fetch from database
        const member = await orgMemControler.getMemberById(request, reply);
        if (reply.sent) return;
        console.log("========== DB HIT: member from database ==========");
        console.log(member);
        // Store in Redis cache for future requests (1 hour expiration)
        await redis.set(cacheKey, JSON.stringify(member), 'EX', 3600);
        return member;
    });

    fastify.put("/organizations/:organization_id/members/:user_id/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.updateMemberSchema
    }, 
    async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.updateMember(request, reply);
    });

    fastify.delete("/organizations/:organization_id/members/:user_id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.deleteMemberSchema
    }, 
    async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.deleteMember(request, reply);
    });

    fastify.put("/organizations/:organization_id/members/:user_id/permissions/add", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.updatePermissionsSchema 
    }, async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.updatePermissions(request, reply);
    });

    fastify.put("/organizations/:organization_id/members/:user_id/permissions/remove", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orgMembersSchema.removePermissionsSchema 
    },  async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.removePermissions(request, reply);
    });
    
}
