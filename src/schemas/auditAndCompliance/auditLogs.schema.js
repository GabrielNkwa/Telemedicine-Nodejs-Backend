// Base schema for a single audit log entry
export const AuditLogSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        accessed_by: { type: "string" }, // populated user ID
        access_method: { type: "string" }, // GET, POST, etc.
        accessed_url: { type: "string" },
        ip_address: { type: "string" },
        user_agent: { type: "string" },
        success: { type: "boolean" },
        failure_reason: { type: "string" },
        createdAt: { type: "string", format: "date-time" }
    }
};

// Schema for GET /audit-logs/all
export const getAuditLogsSchema = {
    description: "Retrieve all audit logs with filters, search, and pagination",
    tags: ["Audit Logs"],
    querystring: {
        type: "object",
        properties: {
        method: { type: "string", description: "HTTP method filter (GET, POST...)" },
        startDate: { type: "string", format: "date", description: "Start date filter" },
        endDate: { type: "string", format: "date", description: "End date filter" },
        search: { type: "string", description: "Search by URL, user agent, or IP" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            data: {
            type: "array",
            items: AuditLogSchema
            },
            pagination: {
            type: "object",
            properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
                totalPages: { type: "integer" },
                nextPage: { type: ["integer", "null"] },
                prevPage: { type: ["integer", "null"] }
            }
            }
        }
        },
        400: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" } } }
    }
};

// Schema for GET /audit-logs/user/:user_id
export const getAuditByUserIdSchema = {
    description: "Retrieve audit logs for a specific user with filters, search, and pagination",
    tags: ["Audit Logs"],
    params: {
        type: "object",
        properties: {
        user_id: { type: "string" }
        }
    },
    querystring: {
        type: "object",
        properties: {
        method: { type: "string" },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        search: { type: "string" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            data: {
            type: "array",
            items: AuditLogSchema
            },
            pagination: {
            type: "object",
            properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
                totalPages: { type: "integer" },
                nextPage: { type: ["integer", "null"] },
                prevPage: { type: ["integer", "null"] }
            }
            }
        }
        },
        400: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" } } }
    }
};
