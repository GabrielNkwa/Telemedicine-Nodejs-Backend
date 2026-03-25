// ===================== Base ContactUs Schema =====================
export const ContactUsSchema = {
  type: "object",
  properties: {
    _id: { type: "string" },
    name: { type: "string" },
    email: { type: "string" },
    phone: { type: "string" },
    subject: { type: "string" },
    message: { type: "string" },
    priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
    status: { type: "string", enum: ["pending", "in_progress", "resolved", "closed"] },
    user_id: { type: "string" },
    assigned_to: { type: ["string", "null"] },
    attachment: {
      type: "object",
      properties: {
        url: { type: ["string", "null"] },
        publicId: { type: ["string", "null"] }
      }
    },
    response: {
      type: "array",
      items: {
        type: "object",
        properties: {
          message: { type: "string" },
          responded_at: { type: "string", format: "date-time" }
        }
      }
    },
    resolution_notes: { type: "string" },
    resolved_at: { type: "string", format: "date-time" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" }
  }
};

// ===================== Create ContactUs (User) =====================
export const createContactUsSchema = {
  description: "Create a new support request",
  tags: ["ContactUs"],
  body: {
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["name", "email", "phone", "subject", "message", "priority"],
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
            subject: { 
              type: "string",
              enum: [
                "general_inquiry",
                "billing_issue",
                "technical_support",
                "account_verification",
                "feature_request",
                "bug_report",
                "partnership",
                "other"
              ]
            },
            message: { type: "string" },
            priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
            // status: { type: "string", enum: ["pending", "in_progress", "resolved", "closed"] },
            attachment: { type: "string", format: "binary" } // file upload field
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
        data: ContactUsSchema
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
    500: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" }
      }
    }
  }
};

// ===================== Get ContactUs (User List) =====================
export const getContactUsSchema = {
  description: "Get user's support requests with pagination, search, and filters",
  tags: ["ContactUs"],
  querystring: {
    type: "object",
    properties: {
      search: { type: "string" },
      status: { type: "string", enum: ["pending", "in_progress", "resolved", "closed"] },
      priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
      page: { type: "integer", minimum: 1, default: 1 },
      limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        data: { type: "array", items: ContactUsSchema },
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
    500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Get ContactUs by ID =====================
export const getContactUsByIdSchema = {
  description: "Get a support request by id (user only)",
  tags: ["ContactUs"],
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
        data: ContactUsSchema
      }
    },
    400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Assign Support Staff (Admin) =====================
export const assignSupportStaffSchema = {
  description: "Assign support staff to a request (admin only)",
  tags: ["ContactUs"],
  params: {
    type: "object",
    required: ["id"],
    properties: { id: { type: "string" } }
  },
  body: {
    type: "object",
    required: ["staff_id"],
    properties: { staff_id: { type: "string" } }
  },
  response: {
    200: { type: "object", properties: { success: { type: "boolean" }, data: ContactUsSchema } },
    403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Get Assigned Support Requests =====================
export const getAssignedSupportRequestsSchema = {
  description: "Get assigned support requests with pagination, search, and filters",
  tags: ["ContactUs"],
  querystring: {
    type: "object",
    properties: {
      search: { type: "string" },
      status: { type: "string", enum: ["pending", "in_progress", "resolved", "closed"] },
      priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
      page: { type: "integer", minimum: 1, default: 1 },
      limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        data: { type: "array", items: ContactUsSchema },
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
    403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Get Assigned Support by ID =====================
export const getAssignedSupportByIdSchema = {
  description: "Get an assigned support request by id",
  tags: ["ContactUs"],
  params: {
    type: "object",
    required: ["id"],
    properties: { id: { type: "string" } }
  },
  response: {
    200: { type: "object", properties: { success: { type: "boolean" }, data: ContactUsSchema } },
    400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Update Support Progress =====================
export const updateSupportProgressSchema = {
  description: "Update progress on a support request (admin/support staff)",
  tags: ["ContactUs"],
  params: {
    type: "object",
    required: ["id"],
    properties: { id: { type: "string" } } // ObjectId
  },
  body: {
    type: "object",
    required: ["responseMessage"],
    properties: {
      responseMessage: { type: "string" }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        data: ContactUsSchema
      }
    },
    400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};

// ===================== Resolve Support Issue =====================
export const resolveSupportIssueSchema = {
  description: "Resolve a support request (admin/support staff)",
  tags: ["ContactUs"],
  params: {
    type: "object",
    required: ["id"],
    properties: { id: { type: "string" } } // ObjectId
  },
  body: {
    type: "object",
    required: ["resolution_notes"],
    properties: {
      resolution_notes: { type: "string" }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" },
        data: ContactUsSchema
      }
    },
    400: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    403: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    404: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } },
    500: { type: "object", properties: { success: { type: "boolean" }, message: { type: "string" } } }
  }
};