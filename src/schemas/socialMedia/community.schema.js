// src/schemas/socialMedia/community.schema.js

export const communitySchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        community_id: { type: "string" },
        community_name: { type: "string" },
        community_description: { type: "string" },
        community_type: { 
            type: "string", 
            enum: ["condition_support", "wellness", "mental_health", "caregivers", "local_health"] 
        },
        related_health_topic: { type: ["string", "null"] },
        avatar_url: { type: ["string", "null"] },
        cover_photo_url: { type: ["string", "null"] },
        privacy: { type: "string", enum: ["public", "private", "closed"] },
        requires_approval: { type: "boolean" },
        member_count: { type: "number" },
        post_count: { type: "number" },
        created_by: { type: "string" },
        is_verified: { type: "boolean" },
        created_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" }
    }
};

export const createCommunitySchema = {
    description: "Create a new community",
    tags: ["Social Media"],
    body: {
        type: "object",
        required: ["community_name", "community_description", "community_type"],
        properties: {
            community_name: { type: "string", maxLength: 255 },
            community_description: { type: "string" },
            community_type: { 
                type: "string", 
                enum: ["condition_support", "wellness", "mental_health", "caregivers", "local_health"] 
            },
            related_health_topic: { type: "string", maxLength: 200 },
            privacy: { type: "string", enum: ["public", "private", "closed"] },
            requires_approval: { type: "boolean" },
            rules: { type: "string" }
        }
    },
    response: {
        201: communitySchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const getCommunitiesSchema = {
    description: "List communities with search and filter",
    tags: ["Social Media"],
    querystring: {
        type: "object",
        properties: {
            search: { type: "string" },
            type: { type: "string" },
            page: { type: "integer", minimum: 1 },
            limit: { type: "integer", minimum: 1, maximum: 100 }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                data: { type: "array", items: communitySchema },
                pagination: {
                    type: "object",
                    properties: {
                        page: { type: "integer" },
                        limit: { type: "integer" },
                        total: { type: "integer" },
                        totalPages: { type: "integer" }
                    }
                }
            }
        },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const joinCommunitySchema = {
    description: "Join a community",
    tags: ["Social Media"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
            id: { type: "string" }
        }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
