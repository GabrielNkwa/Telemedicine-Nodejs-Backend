import * as orgMemControler from "../../controllers/organization/orgMember.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import {checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function organizationMemberRoutes(fastify, option) {
    const redis = option.redis;

    // Schema for creating a member
    const createMemberSchema = {
        body: {
            type: "object",
            required: ["organization_id", "user_id", "role_in_organization", "employment_type", "status"],
            properties: {
                organization_id: { type: "string" },
                user_id: { type: "string" },
                role_in_organization: {
                type: "string",
                enum: ["owner", "admin", "doctor", "nurse", "pharmacist", "staff", "billing_manager"]
                },
                employment_type: {
                type: "string",
                enum: ["full_time", "part_time", "contractor", "volunteer"]
                },
                status: {
                type: "string",
                enum: ["active", "inactive", "on_leave"]
                },
                permissions: { type: "array", items: { type: "string" } }
            }
        }
    };

    fastify.post("/organizations/:organization_id/members/create", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: createMemberSchema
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
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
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
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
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
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, 
    async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.updateMember(request, reply);
    });

    fastify.delete("/organizations/:organization_id/members/:user_id/delete", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, 
    async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.deleteMember(request, reply);
    });

    fastify.put("/organizations/:organization_id/members/:user_id/permissions/add", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger] 
    }, async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.updatePermissions(request, reply);
    });

    fastify.put("/organizations/:organization_id/members/:user_id/permissions/remove", { 
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger] 
    },  async (request, reply) => {
        // Invalidate Redis cache for this member and members list of this organization
        await redis.del(`org:${request.params.organization_id}:member:${request.params.user_id}`);
        await redis.del(`org:${request.params.organization_id}:members`);
        return await orgMemControler.removePermissions(request, reply);
    });
    
}
