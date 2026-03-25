// schemas/emailSchema.js

const ROLE_TYPES = [
    "all", "patient", "doctor", "nurse", "pharmacist", "admin",
    "social_worker", "counselor", "lab_technician", 
    "care_coordinator", "community_health_worker"
];

const ADMIN_LEVELS = [
    "super_admin", 
    "org_admin", 
    "support_staff", 
    "moderator"
];

const ROLE_TYPES_OR_NULL = [...ROLE_TYPES, null];

// Base EmailLog schema
export const EmailLogSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        email_id: { type: "string" },
        sender_id: { type: "string" },
        subject: { type: "string" },
        roleType: {
            type: ["string", "null"],
            enum: ROLE_TYPES_OR_NULL
        },
        adminLevel: {
            type: "string",
            enum: ADMIN_LEVELS
        },
        recipients: { type: "array", items: { type: "string" } },
        templateData: { type: "object" },
        image_url: {
        type: "object",
        properties: {
            url: { type: "string" },
            publicId: { type: "string" }
        }
        },
        created_at: { type: "string", format: "date-time" }
    }
};

// CREATE Bulk Email
export const createBulkEmailSchema = {
    description: "Send bulk emails to filtered user groups (Super Admins or Org Admins only)",
    tags: ["Email"],
    body: {
        content: {
            "multipart/form-data": {
                schema: {
                    type: "object",
                    additionalProperties: false,
                    required: ["roleType", "subject", "templateData"],
                    properties: {
                        roleType: {
                        type: "string",
                        enum: ROLE_TYPES
                        },
                        adminLevel: {
                        type: "string",
                        enum: ADMIN_LEVELS
                        },
                        subject: { type: "string" },
                        templateData: { type: "string" }, // JSON stringified
                        file: { type: "string", format: "binary" } // optional image upload
                    }
                }
            }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" }
        }
        },
        403: {
        type: "object",
        properties: { error: { type: "string" } }
        },
        500: {
        type: "object",
        properties: { error: { type: "string" } }
        }
    }
};

// CREATE Email to Specific Users
export const createUserEmailSchema = {
    description: "Send emails to specific users (e.g those whose account got suspended) by their IDs (Super Admins or Org Admins only)",
    tags: ["Email"],
    body: {
        content: {
            "multipart/form-data": {
                schema: {
                    type: "object",
                    additionalProperties: false,
                    required: ["userIds", "subject", "templateData"],
                    properties: {
                        userIds: {
                            type: "string" 
                        },
                        subject: { type: "string" },
                        templateData: { type: "string" }, // JSON stringified
                        file: { type: "string", format: "binary" } // optional image upload
                    }
                }
            }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" }
            }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

