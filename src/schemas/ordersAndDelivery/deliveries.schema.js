// Base schema for a Delivery
export const DeliverySchema = {
  type: "object",
  properties: {
    _id: { type: "string" },
    order_id: { type: "string" }, // link to unified order
    customer_id: { type: "string" },
    organization_id: { type: "string" }, // vendor/organization reference
    delivery_status: { 
      type: "string", 
      enum: ["pending","ready_for_pickup","out_for_delivery","delivered","failed","cancelled"] 
    },
    courier_name: { type: "string" },
    courier_phone: { type: "string" },
    vehicle_type: { type: "string" },
    vehicle_number: { type: "string" },
    delivery_notes: { type: "string" },
    failed_reason: { type: "string" },
    recipient_signature_url: {
      type: "object",
      properties: {
        url: { type: "string" },
        publicId: { type: "string" }
      }
    },
    delivery_proof_photo_url: {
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

// ===================== User Deliveries =====================

// GET User Deliveries
export const getUserDeliveriesSchema = {
  description: "Retrieve deliveries for the authenticated user",
  tags: ["Deliveries - User"],
  querystring: {
    type: "object",
    properties: {
      status: { type: "string" }
    }
  },
  response: {
    200: {
      type: "array",
      items: DeliverySchema
    },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};

// UPDATE User Delivery
export const updateUserDeliverySchema = {
  description: "Update a delivery (user can confirm proof/signature)",
  tags: ["Deliveries - User"],
  params: {
    type: "object",
    properties: {
      id: { type: "string" }
    },
    required: ["id"]
  },
  body: {
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            delivery_notes: { type: "string" },
            proof_signature: { type: "string", format: "binary" } // optional file upload
          }
        }
      }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        message: { type: "string" },
        delivery: DeliverySchema
      }
    },
    404: { type: "object", properties: { message: { type: "string" } } },
    500: { type: "object", properties: { message: { type: "string" } } }
  }
};

// ===================== Organization Deliveries =====================

// GET Organization Deliveries
export const getOrganizationDeliveriesSchema = {
  description: "Retrieve deliveries for an organization",
  tags: ["Deliveries - Organization"],
  params: {
    type: "object",
    properties: {
      organization_id: { type: "string" }
    },
    required: ["organization_id"]
  },
  querystring: {
    type: "object",
    properties: {
      status: { type: "string" },
      page: { type: "integer", minimum: 1, default: 1 },
      limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        deliveries: {
          type: "array",
          items: DeliverySchema
        },
        pagination: {
          type: "object",
          properties: {
            total: { type: "integer" },
            page: { type: "integer" },
            limit: { type: "integer" },
            totalPages: { type: "integer" }
          }
        }
      }
    },
    403: { type: "object", properties: { error: { type: "string" } } },
    500: { type: "object", properties: { message: { type: "string" } } }
  }
};

// UPDATE Organization Delivery
export const updateOrganizationDeliverySchema = {
  description: "Update a delivery (organization only)",
  tags: ["Deliveries - Organization"],
  params: {
    type: "object",
    properties: {
      id: { type: "string" },
      organization_id: { type: "string" }
    },
    required: ["id", "organization_id"]
  },
  body: {
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            delivery_status: { type: "string", enum: ["pending","ready_for_pickup","out_for_delivery","delivered","failed","cancelled"] },
            courier_name: { type: "string" },
            courier_phone: { type: "string" },
            vehicle_type: { type: "string" },
            vehicle_number: { type: "string" },
            delivery_notes: { type: "string" },
            failed_reason: { type: "string" },
            proof_document: { type: "string", format: "binary" } // optional file upload
          }
        }
      }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        message: { type: "string" },
        delivery: DeliverySchema
      }
    },
    403: { type: "object", properties: { error: { type: "string" } } },
    404: { type: "object", properties: { message: { type: "string" } } },
    500: { type: "object", properties: { message: { type: "string" } } }
  }
};
