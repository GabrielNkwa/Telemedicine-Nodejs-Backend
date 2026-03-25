// googleAuth.schemas.js

// ===================== Base Schema =====================
export const GoogleAuthUserSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        googleId: { type: "string" },
        email: { type: "string" },
        account_status: { type: "string" },
        auth_provider: { type: "string" },
        is_email_verified: { type: "boolean" },
        last_login_at: { type: "string", format: "date-time" }
    }
};

// ===================== Google Auth (Login/Signup) =====================
export const googleAuthSchema = {
    description: "Authenticate or sign up a user via Google OAuth",
    tags: ["Google Authentication"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["id_token"],
        properties: {
        id_token: { type: "string" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            user: GoogleAuthUserSchema,
            token: { type: "string" } // included for mobile clients
        }
        },
        201: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            user: GoogleAuthUserSchema,
            token: { type: "string" } // included for mobile clients
        }
        },
        400: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" }
        }
        },
        401: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" }
        }
        },
        500: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" }
        }
        }
    }
};
