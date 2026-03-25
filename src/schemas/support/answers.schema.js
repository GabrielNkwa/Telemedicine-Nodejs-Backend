// ===================== Base Answer Schema =====================
export const AnswerSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        answer_id: { type: "string" },
        question: { type: "string" },
        answer: { type: "string" },
        category: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
        status: { type: "string", enum: ["draft", "published", "archived"] },
        created_by: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Ask Question (User) =====================
export const askQuestionSchema = {
    description: "Submit a new question (user only)",
    tags: ["Answers"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["question"],
        properties: {
        question: { type: "string" },
        category: { type: "string" },
        tags: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: AnswerSchema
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

// ===================== Provide Answer (Admin) =====================
export const provideAnswerSchema = {
    description: "Provide an answer and update status (admin only)",
    tags: ["Answers"],
    params: {
        type: "object",
        required: ["id"],
        properties: {
        id: { type: "string" } // answer_id
        }
    },
    body: {
        type: "object",
        required: ["answer"],
        properties: {
        answer: { type: "string" },
        status: { type: "string", enum: ["draft", "published", "archived"] }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                data: AnswerSchema
            }
        },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

// ===================== Get Answers (List) =====================
export const getAnswersSchema = {
    description: "Get answers/questions with pagination, search, and filters",
    tags: ["Answers"],
    querystring: {
        type: "object",
        properties: {
        search: { type: "string" },
        category: { type: "string" },
        status: { type: "string", enum: ["draft", "published", "archived"] },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            data: { type: "array", items: AnswerSchema },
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

// ===================== Get Answer by ID =====================
export const getAnswerByIdSchema = {
    description: "Get an answer/question by id",
    tags: ["Answers"],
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
            data: AnswerSchema
        }
        },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};
