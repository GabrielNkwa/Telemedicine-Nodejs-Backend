// ===================== Base Suggestion Schema =====================
export const SuggestionSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        category: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        urgency: { type: "string", enum: ["low", "medium", "high"] },
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        tags: { type: "array", items: { type: "string" } },
        created_by: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Suggestion =====================
export const createSuggestionSchema = {
    description: "Create a new suggestion",
    tags: ["Suggestions"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["category", "title", "urgency"],
        properties: {
        category: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        urgency: { type: "string", enum: ["low", "medium", "high"] },
        tags: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: SuggestionSchema
        }
        },
        400: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            missingFields: { type: "array", items: { type: "string" } }
        }
        },
        429: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

// ===================== Update Suggestion Status =====================
export const updateSuggestionStatusSchema = {
    description: "Update suggestion status (admin only)",
    tags: ["Suggestions"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
        id: { type: "string" } // ObjectId
        }
    },
    body: {
        type: "object",
        required: ["status"],
        properties: {
        status: { type: "string", enum: ["pending", "approved", "rejected"] }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: SuggestionSchema
        }
        },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

// ===================== Get Suggestions (List) =====================
export const getSuggestionsSchema = {
    description: "Get suggestions with pagination, search, and filters (admin only)",
    tags: ["Suggestions"],
    querystring: {
        type: "object",
        properties: {
        search: { type: "string" },
        category: { type: "string" },
        urgency: { type: "string", enum: ["low", "medium", "high"] },
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            data: { type: "array", items: SuggestionSchema },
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
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

// ===================== Get Suggestion by ID =====================
export const getSuggestionByIdSchema = {
    description: "Get a suggestion by id (admin only)",
    tags: ["Suggestions"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
        id: { type: "string" } // ObjectId
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            data: SuggestionSchema
        }
        },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

