// userProfile.schemas.js

// ===================== Base Profile Schema =====================
export const UserProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        first_name: { type: "string" },
        last_name: { type: "string" },
        middle_name: { type: "string" },
        date_of_birth: { type: "string", format: "date" },
        gender: { type: "string", enum: ["male", "female", "other"] },
        bio: { type: "string" },
        location_country: { type: "string" },
        location_state: { type: "string" },
        location_city: { type: "string" },
        location_address: { type: "string" },
        postal_code: { type: "string" },
        preferred_language: { type: "string" },
        timezone: { type: "string" },
        profile_photo_url: {
        type: "object",
        properties: {
            url: { type: "string" },
            publicId: { type: "string" }
        }
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Base Role Profile Schema =====================
export const RoleProfileSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        user_id: { type: "string" },
        role_type: { type: "string", enum: ["doctor", "nurse", "counselor", "pharmacist", "social_worker"] },
        role_profile: { type: "object" } // flexible, since each role has different fields
    }
};

// ===================== Create Profile =====================
export const createProfileSchema = {
    description: "Create a new user profile",
    tags: ["User Profile"],
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            required: [
                "first_name",
                "last_name",
                "date_of_birth",
                "gender",
                "bio",
                "location_country",
                "location_state",
                "location_city",
                "location_address",
                "postal_code",
                "preferred_language",
                "timezone"
            ],
            properties: {
                first_name: { type: "string" },
                last_name: { type: "string" },
                middle_name: { type: "string" },
                date_of_birth: { type: "string", format: "date" },
                gender: { type: "string" },
                bio: { type: "string" },
                location_country: { type: "string" },
                location_state: { type: "string" },
                location_city: { type: "string" },
                location_address: { type: "string" },
                postal_code: { type: "string" },
                preferred_language: { type: "string" },
                timezone: { type: "string" },
                profile_picture: { type: "string", format: "binary" } // file upload field
            }
            }
        }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: UserProfileSchema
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
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

// ===================== Update Profile =====================
export const updateProfileSchema = {
    description: "Update an existing user profile",
    tags: ["User Profile"],
    body: {
        content: {
        "multipart/form-data": {
            schema: {
            type: "object",
            additionalProperties: false,
            properties: {
                first_name: { type: "string" },
                last_name: { type: "string" },
                middle_name: { type: "string" },
                date_of_birth: { type: "string", format: "date" },
                gender: { type: "string" },
                bio: { type: "string" },
                location_country: { type: "string" },
                location_state: { type: "string" },
                location_city: { type: "string" },
                location_address: { type: "string" },
                postal_code: { type: "string" },
                preferred_language: { type: "string" },
                timezone: { type: "string" },
                profile_picture: { type: "string", format: "binary" } // file upload field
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
            message: { type: "string" },
            data: UserProfileSchema
        }
        },
        400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
        500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
    }
};

// ===================== Get Users Profile (Paginated) =====================
export const getUsersProfileSchema = {
    description: "Retrieve multiple user profiles with role enrichment and pagination",
    tags: ["User Profile"],
    querystring: {
        type: "object",
        properties: {
        search: { type: "string" },
        filter: { type: "string" },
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
            items: {
                allOf: [UserProfileSchema, RoleProfileSchema]
            }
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
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Single Profile =====================
export const getProfileSchema = {
    description: "Retrieve a single user profile with role enrichment",
    tags: ["User Profile"],
    params: {
        type: "object",
        required: ["user_id"],
        properties: {
        user_id: { type: "string" }
        }
    },
    response: {
        200: {
        allOf: [UserProfileSchema, RoleProfileSchema]
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};