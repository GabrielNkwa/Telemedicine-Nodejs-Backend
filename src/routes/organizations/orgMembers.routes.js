import {
    createMember,
    getMembers,
    getMemberById,
    updateMember,
    deleteMember
} from "../../controllers/organization/orgMember.controller.js";

export default async function organizationMemberRoutes(fastify, options) {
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
        preHandler: [fastify.authenticate],
        schema: createMemberSchema
    }, createMember);

    fastify.get("/organizations/:organization_id/members", {
        preHandler: [fastify.authenticate]
    }, getMembers);

    fastify.get("/members/organization_id/:id", {
        preHandler: [fastify.authenticate]
    }, getMemberById);

    fastify.put("/members/organization_id/:id/update", {
        preHandler: [fastify.authenticate]
    }, updateMember);

    fastify.delete("/members/organization_id/:id/delete", {
        preHandler: [fastify.authenticate]
    }, deleteMember);
}
