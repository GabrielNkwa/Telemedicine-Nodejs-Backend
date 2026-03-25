// ===================== Base Schema =====================
export const AppleAuthUserSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        appleId: { type: "string" }, // Apple unique user ID (sub)
        email: { type: ["string", "null"] }, // may be null after first login
        account_status: { type: "string" },
        auth_provider: { type: "string", enum: ["apple"] },
        is_email_verified: { type: "boolean" },
        last_login_at: { type: "string", format: "date-time" }
    }
};

// ===================== Apple Auth (Login/Signup) =====================
export const appleAuthSchema = {
    description: "Authenticate or sign up a user via Apple OAuth",
    tags: ["Apple Authentication"],
    
    body: {
        type: "object",
        required: ["identity_token"],
        properties: {
            identity_token: { type: "string" } // JWT from Apple
        }
    },

    response: {
        200: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" }, // "Login successful"
                user: AppleAuthUserSchema,
                token: { type: "string" } // included for mobile clients
            }
        },

        201: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" }, // "Signup successful"
                user: AppleAuthUserSchema,
                token: { type: "string" } // included for mobile clients
            }
        },

        400: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" } // Missing/invalid token
            }
        },

        401: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" } // Provider conflict
            }
        },

        500: {
            type: "object",
            properties: {
                success: { type: "boolean" },
                message: { type: "string" } // Server error
            }
        }
    }
};