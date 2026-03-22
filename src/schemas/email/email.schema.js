// Verify Email
export const verifyEmailSchema = {
    description: "Verify a user's email using a token",
    tags: ["Email Verification"],
    querystring: {
        type: "object",
        required: ["token"],
        properties: {
        token: { type: "string", description: "JWT verification token" }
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
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};

// Resend Verification Email
export const resendVerificationEmailSchema = {
    description: "Resend a verification email to the user",
    tags: ["Email Verification"],
    body: {
        type: "object",
        required: ["email"],
        properties: {
        email: { type: "string", format: "email" }
        }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        429: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
