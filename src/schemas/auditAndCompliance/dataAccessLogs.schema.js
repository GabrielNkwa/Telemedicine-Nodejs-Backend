// Base schema for a single data access log entry
export const DataAccessLogSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        accessed_by: { type: "string" }, // populated user ID
        access_method: { type: "string" }, // GET, POST, etc.
        accessed_url: { type: "string" },
        ip_address: { type: "string" },
        user_agent: { type: "string" },
        createdAt: { type: "string", format: "date-time" }
    }
};

// GET /data-access-logs/all
export const getDataAccessLogsSchema = {
    description: "Retrieve all data access logs with filters, search, and pagination",
    tags: ["Data Access Logs"],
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
            items: DataAccessLogSchema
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
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" } } }
    }
};

// GET /data-access-logs/user/:user_id
export const getDataAccessLogsByUserIdSchema = {
    description: "Retrieve data access logs for a specific user with filters, search, and pagination",
    tags: ["Data Access Logs"],
    params: {
        type: "object",
        properties: { user_id: { type: "string" } }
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
            items: DataAccessLogSchema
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
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" } } }
    }
};

// GET /audit/my-data-access-logs
export const getUserDataAccessLogsSchema = {
    description: "Retrieve data access logs for the authenticated user with filters and pagination",
    tags: ["Data Access Logs"],
    querystring: {
        type: "object",
        properties: {
        success: { type: "boolean", description: "Filter by success/failure" },
        method: { type: "string", description: "HTTP method filter (GET, POST...)" },
        startDate: { type: "string", format: "date", description: "Start date filter" },
        endDate: { type: "string", format: "date", description: "End date filter" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
                logs: {
                type: "array",
                items: {
                    type: "object",
                    properties: {
                    access_log_id: { type: "string" },
                    accessed_by: { type: "string" },
                    ip_address: { type: "string" },
                    success: { type: "boolean" },
                    action: { type: "string" },
                    createdAt: { type: "string", format: "date-time" }
                    }
                }
                }
            }
        },
        500: { type: "object", properties: { message: { type: "string" } } }
    }
};

