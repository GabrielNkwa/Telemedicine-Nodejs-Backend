// Base schema for a single consent record

export const ConsentRecordSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        consent_id: { type: "string" },
        user_id: { type: "string" },
        consent_type: { 
        type: "string", 
        enum: ["treatment", "telehealth", "data_sharing", "research", "marketing", "recording"] 
        },
        consent_text: { type: "string" },
        consent_version: { type: "string" },
        granted: { type: "boolean" },
        granted_at: { type: "string", format: "date-time" },
        revoked_at: { type: "string", format: "date-time" },
        expires_at: { type: "string", format: "date-time" },
        related_entity_id: { type: "string" },
        related_entity_type: { type: "string" },
        ip_address: { type: "string" },
        updated_at: { type: "string", format: "date-time" },
        history: {
        type: "array",
        items: {
            type: "object",
            properties: {
            updated_by: { type: "string" },
            updated_at: { type: "string", format: "date-time" },
            changes: { type: "object" }
            }
        }
        }
    }
};

// Create consent
export const createConsentSchema = {
    description: "Create a new consent record",
    tags: ["Consent Records"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["consent_type", "consent_text", "consent_version", "granted"],
        properties: {
        consent_type: ConsentRecordSchema.properties.consent_type,
        consent_text: { type: "string" },
        consent_version: { type: "string" },
        granted: { type: "boolean" },
        expires_at: { type: "string", format: "date-time" },
        related_entity_id: { type: "string" },
        related_entity_type: { type: "string" }
        }
    },
    response: {
        201: ConsentRecordSchema,
        401: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "string" } } }
    }
};

// Get patient consents
export const getPatientConsentsSchema = {
    description: "Get all consents for a patient",
    tags: ["Consent Records"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: { user_id: { type: "string" } }
    },
    response: {
        200: {
        type: "array",
        items: ConsentRecordSchema
        },
        403: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "string" } } }
    }
};

// Revoke consent
export const revokeConsentSchema = {
    description: "Revoke a consent record",
    tags: ["Consent Records"],
    params: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "string" } }
    },
    response: {
        200: ConsentRecordSchema,
        401: { type: "object", properties: { message: { type: "string" } } },
        403: { type: "object", properties: { message: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "string" } } }
    }
};

// Update consent
export const updateConsentSchema = {
    description: "Update an existing consent record",
    tags: ["Consent Records"],
    params: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "string" } }
    },
    body: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
            consent_text: { type: "string" },
            consent_version: { type: "string" },
            granted: { type: "boolean" },
            expires_at: { type: "string", format: "date-time" }
        }
    },
    response: {
        200: ConsentRecordSchema,
        401: { type: "object", properties: { message: { type: "string" } } },
        403: { type: "object", properties: { message: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "string" } } }
    }
};
