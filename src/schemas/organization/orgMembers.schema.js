// orgMembers.schemas.js

// Base schema for an Organization Member
export const OrganizationMemberSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        organization_id: { type: "string" },
        user_id: { type: "string" },
        role_in_organization: {
            type: "string",
            enum: ["owner", "admin", "doctor", "nurse", "pharmacist", "staff", "billing_manager"]
        },
        employment_type: {
            type: "string",
            enum: ["full_time", "part_time", "contractor", "volunteer"]
        },
        status: {
            type: "string",
            enum: ["active", "inactive", "on_leave"]
        },
        permissions: {
            type: "array",
            items: { type: "string" }
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create Member =====================
export const createMemberSchema = {
    description: "Add a new member to an organization",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: { organization_id: { type: "string" } },
        required: ["organization_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["user_id", "role_in_organization", "employment_type", "status"],
        properties: {
        organization_id: { type: "string" },
        user_id: { type: "string" },
        role_in_organization: {
            type: "string",
            enum: ["owner", "admin", "doctor", "nurse", "pharmacist", "staff", "billing_manager"]
        },
        employment_type: {
            type: "string",
            enum: ["full_time", "part_time", "contractor", "volunteer"]
        },
        status: {
            type: "string",
            enum: ["active", "inactive", "on_leave"]
        },
        permissions: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        201: OrganizationMemberSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Members =====================
export const getMembersSchema = {
    description: "Retrieve all members of an organization",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: { organization_id: { type: "string" } },
        required: ["organization_id"]
    },
    response: {
        200: { type: "array", items: OrganizationMemberSchema },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Member by ID =====================
export const getMemberByIdSchema = {
    description: "Retrieve a single member of an organization by user ID",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" },
        user_id: { type: "string" }
        },
        required: ["organization_id", "user_id"]
    },
    response: {
        200: OrganizationMemberSchema,
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Member =====================
export const updateMemberSchema = {
    description: "Update an existing organization member",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" },
        user_id: { type: "string" }
        },
        required: ["organization_id", "user_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
        role_in_organization: {
            type: "string",
            enum: ["owner", "admin", "doctor", "nurse", "pharmacist", "staff", "billing_manager"]
        },
        employment_type: {
            type: "string",
            enum: ["full_time", "part_time", "contractor", "volunteer"]
        },
        status: {
            type: "string",
            enum: ["active", "inactive", "on_leave"]
        },
        permissions: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        200: OrganizationMemberSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Delete Member =====================
export const deleteMemberSchema = {
    description: "Delete a member from an organization",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" },
        user_id: { type: "string" }
        },
        required: ["organization_id", "user_id"]
    },
    response: {
        200: { type: "object", properties: { message: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Permissions =====================
export const updatePermissionsSchema = {
    description: "Add or update permissions for an organization member",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" },
        user_id: { type: "string" }
        },
        required: ["organization_id", "user_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["permissions"],
        properties: {
        permissions: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            updatedOrgMemberPerm: OrganizationMemberSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Remove Permissions =====================
export const removePermissionsSchema = {
    description: "Remove permissions from an organization member",
    tags: ["Organization Members"],
    params: {
        type: "object",
        properties: {
        organization_id: { type: "string" },
        user_id: { type: "string" }
        },
        required: ["organization_id", "user_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        required: ["permissions"],
        properties: {
        permissions: { type: "array", items: { type: "string" } }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            removedOrgMemberPerm: OrganizationMemberSchema
        }
        },
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};
