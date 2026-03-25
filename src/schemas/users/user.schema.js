// ===================== Base User Schema =====================
export const UserSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        email: { type: "string", format: "email" },
        auth_provider: { type: "string" },
        account_status: { 
        type: "string", 
        enum: ["pending_verification", "active", "suspended", "deactivated"] 
        },
        is_email_verified: { type: "boolean" },
        last_login_at: { type: "string", format: "date-time" },
        updated_at: { type: "string", format: "date-time" },
        // New fields
        login_history: {
        type: "array",
        items: {
            type: "object",
            properties: {
            ip: { type: "string" },
            user_agent: { type: "string" },
            }
        }
        },
        otp_expires_at: { type: "string", format: "date-time" }
    }
};

// ===================== Verify Identity =====================
export const verifyIdentitySchema = {
    description: "Verify identity via OTP for new device login",
    tags: ["Auth"],
    body: {
        type: "object",
        required: ["email", "otp"],
        properties: {
        email: { type: "string", format: "email" },
        otp: { type: "string", minLength: 6, maxLength: 6 }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                message: { type: "string" },
                requiresOtp: { type: "boolean", const: false },
                user: UserSchema,
                token: { type: "string" } // token returned for mobile clients
            }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" }, requiresOtp: { type: "boolean", const: true } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

export const resendVerifyIdentityOtpSchema = {
   description: "Resend verify identity request via OTP for new device login",
    tags: ["Auth"],
    body: {
        type: "object",
        required: ["email"],
        properties: {
        email: { type: "string", format: "email" }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                message: { type: "string" },
                requiresOtp: { type: "boolean", const: true } 
            }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        429: { type: "object", properties: { error: { type: "string" }, requiresOtp: { type: "boolean", const: true } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
}

// ===================== Get User By ID =====================
export const getUserByIdSchema = {
    description: "Retrieve the authenticated user's profile",
    tags: ["User"],
    response: {
        200: UserSchema,
        404: {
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

// ===================== Register =====================
export const registerSchema = {
    description: "Register a new user account",
    tags: ["Auth"],
    body: {
        type: "object",
        required: ["email", "password"],
        properties: {
            email: { type: "string" },
            password: { type: "string" }
        }
    },
    response: {
        201: { type: "object", properties: { message: { type: "string" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        409: { type: "object", properties: { error: { type: "string" } } },
        422: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Login =====================
export const loginSchema = {
    description: "Login with email and password",
    tags: ["Auth"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["email", "password"],
        properties: {
        email: { type: "string", format: "email" },
        password: { type: "string" }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            user: UserSchema,
            token: { type: "string" } // token returned for mobile clients
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        401: { type: "object", properties: { error: { type: "string" } } },
        403: {
        type: "object",
        properties: {
            error: { type: "string" },
            // Optional: include a flag so frontend knows OTP verification is required
            requiresOtp: { type: "boolean" }
        }
        },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Logout =====================
export const logoutSchema = {
  description: "Logout the current user by clearing JWT cookie",
  tags: ["Auth"],
  response: {
    200: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Change Password =====================
export const changePasswordSchema = {
  description: "Change password for authenticated user",
  tags: ["Auth"],
  body: {
    type: "object",
    additionalProperties: false,
    required: ["old_password", "new_password"],
    properties: {
      old_password: { type: "string", minLength: 8 },
      new_password: { type: "string", minLength: 8 }
    }
  },
  response: {
    200: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    400: { type: "object", properties: { error: { type: "string" } } },
    401: { type: "object", properties: { error: { type: "string" } } },
    404: { type: "object", properties: { error: { type: "string" } } },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};

// ===================== Forgot Password =====================
export const forgotPasswordSchema = {
    description: "Send password reset email",
    tags: ["Auth"],
    body: {
        type: "object",
        additionalProperties: false,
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

// ===================== Reset Password =====================
export const resetPasswordSchema = {
    description: "Reset user password using token",
    tags: ["Auth"],
    querystring: {
        type: "object",
        required: ["token"],
        properties: {
        token: { type: "string" }
        }
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["newPassword"],
        properties: {
        newPassword: { type: "string", minLength: 8 }
        }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Suspend Account =====================
export const suspendAccountSchema = {
    description: "Suspend a user account (admin only)",
    tags: ["User Management"],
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
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Account Deactivation =====================
export const accountDeactivationRequestSchema = {
    description: "Request account deactivation (user initiated)",
    tags: ["User Management"],
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
// ===================== Deactivate Account =====================
export const deactivateAccountSchema = {
    description: "Deactivate account using token",
    tags: ["User Management"],
    querystring: {
        type: "object",
        required: ["token"],
        properties: {
        token: { type: "string" }
        }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Reactivate Account =====================
export const reactivateAccountSchema = {
    description: "Reactivate account using token",
    tags: ["User Management"],
    querystring: {
        type: "object",
        required: ["token"],
        properties: {
        token: { type: "string" }
        }
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

