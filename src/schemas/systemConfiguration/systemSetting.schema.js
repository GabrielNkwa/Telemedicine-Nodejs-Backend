// systemSettings.schemas.js

// ===================== Base Schema =====================
export const SystemSettingSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        setting_id: { type: "string" },
        setting_key: { type: "string" },
        setting_value: { type: "string" },
        setting_type: { type: "string" },
        setting_category: { type: "string" },
        description: { type: "string" },
        is_public: { type: "boolean" },
        updated_by: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// ===================== Create System Setting =====================
export const createSystemSettingSchema = {
    description: "Create a new system setting (admin only)",
    tags: ["System Settings"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["setting_key", "setting_value", "setting_type"],
        properties: {
        setting_key: { type: "string" },
        setting_value: { type: "string" },
        setting_type: { type: "string" },
        setting_category: { type: "string" },
        description: { type: "string" },
        is_public: { type: "boolean" }
        }
    },
    response: {
        201: SystemSettingSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update System Setting =====================
export const updateSystemSettingSchema = {
    description: "Update an existing system setting (admin only)",
    tags: ["System Settings"],
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
        setting_key: { type: "string" },
        setting_value: { type: "string" },
        setting_type: { type: "string" },
        setting_category: { type: "string" },
        description: { type: "string" },
        is_public: { type: "boolean" }
        }
    },
    response: {
        200: SystemSettingSchema,
        400: { type: "object", properties: { error: { type: "string" } } },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
        500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get System Settings =====================
export const getSystemSettingsSchema = {
  description: "Retrieve all system settings",
  tags: ["System Settings"],
  response: {
    200: {
      type: "array",
      items: SystemSettingSchema
    },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};