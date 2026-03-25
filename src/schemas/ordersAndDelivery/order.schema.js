// order.schemas.js
import { OrderItemSchema } from "./orderItems.schema.js"

// Base schema for an Order
export const OrderSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        order_number: { type: "string" },
        customer_id: { type: "string" },
        pharmacy_id: { type: "string" },
        order_type: { type: "string" },
        order_status: { type: "string" },
        payment_id: { type: "string" },
        payment_status: { type: "string" },
        subtotal: { type: "number" },
        delivery_fee: { type: "number" },
        tax: { type: "number" },
        discount: { type: "number" },
        total_amount: { type: "number" },
        delivery_method: { type: "string" },
        delivery_address: {
            type: "object",
            properties: {
                street: { type: "string" },
                city: { type: "string" },
                state: { type: "string" },
                country: { type: "string" },
                postal_code: { type: "string" }
            }
        },
        platform_fee_percentage: { type: "number" },
        platform_fee: { type: "number" },
        vendor_payout: { type: "number" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// Base schema for a Payment
export const PaymentSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        payer_user_id: { type: "string" },
        payment_type: { type: "string" },
        amount: { type: "number" },
        currency: { type: "string" },
        payment_method: { type: "string" },
        payment_status: { type: "string" },
        transaction_reference: { type: "string" },
        payment_gateway: { type: "string" },
        vendor_payments: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    organization_id: { type: "string" },
                    subtotal: { type: "number" },
                    platform_fee: { type: "number" },
                    vendor_payout: { type: "number" },
                    payout_status: { type: "string", enum: ["pending","paid","failed"] }
                }
            }
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" }
    }
};

// VendorSchema.js
export const VendorSchema = {
    type: "object",
    properties: {
        organization_id: { type: "string" },
        subtotal: { type: "number" },
        platform_fee: { type: "number" },
        vendor_payout: { type: "number" },
        delivery_status: { 
        type: "string", 
        enum: ["pending","ready_for_pickup","out_for_delivery","delivered","cancelled"] 
        }
    }
};

// ===================== Checkout =====================
export const checkoutSchema = {
    description: "Perform checkout for active cart items",
    tags: ["Orders"],
    body: {
        type: "object",
        additionalProperties: false,
        required: ["order_type", "delivery_method", "delivery_address"],
        properties: {
        order_type: { type: "string", enum: ["delivery", "pickup"] },
        delivery_method: { type: "string", enum: ["doorstep", "pickup_station"] },
        delivery_address: {
            type: "object",
            required: ["street", "city", "state", "country", "postal_code"],
            properties: {
            street: { type: "string" },
            city: { type: "string" },
            state: { type: "string" },
            country: { type: "string" },
            postal_code: { type: "string" }
            }
        },
        discount_code: { type: "string" }
        }
    },
    response: {
        201: {
        type: "object",
        properties: {
            message: { type: "string" },
            order: OrderSchema,
            payment: PaymentSchema
        }
        },
        400: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Get User Orders =====================
export const getUserOrdersSchema = {
    description: "Retrieve orders for the authenticated user with pagination",
    tags: ["Orders"],
    querystring: {
        type: "object",
        properties: {
            status: { type: "string" },
            startDate: { type: "string", format: "date-time" },
            endDate: { type: "string", format: "date-time" },
            page: { type: "integer", minimum: 1, default: 1 },
            limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
            type: "object",
            properties: {
                orders: {
                    type: "array",
                    items: {
                        type: "object",
                            properties: {
                            ...OrderSchema.properties,
                            vendors: {
                                type: "array",
                                items: VendorSchema
                            },
                            items: {
                                type: "array",
                                items: OrderItemSchema
                            }
                        }
                    }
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
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Get Organization Orders =====================
export const getOrganizationOrdersSchema = {
    description: "Retrieve orders for an organization (pharmacy) with pagination",
    tags: ["Orders - Organization"],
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
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            orders: {
            type: "array",
            items: {
                type: "object",
                properties: {
                order_id: { type: "string" },
                order_number: { type: "string" },
                customer_id: { type: "string" },
                order_type: { type: "string" },
                order_status: { type: "string" },
                payment_status: { type: "string" },
                createdAt: { type: "string", format: "date-time" },
                payment: PaymentSchema,
                vendors: {
                    type: "array",
                    items: VendorSchema
                },
                items: {
                    type: "array",
                    items: OrderItemSchema
                }
                }
            }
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
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

// ===================== Update Organization Order =====================
export const updateOrderSchema = {
    description: "Update an order (organization only, with permission check)",
    tags: ["Orders - Organization"],
    params: {
        type: "object",
        properties: {
            id: { type: "string" },
            organization_id: { type: "string" }
        },
        required: ["id", "organization_id"]
    },
    body: {
        type: "object",
        additionalProperties: false,
        properties: {
            delivery_status: { type: "string", enum: ["pending","ready_for_pickup","out_for_delivery","delivered","cancelled"] },
            // optionally allow updating delivery method/address if permitted
            delivery_method: { type: "string", enum: ["doorstep", "pickup_station"] },
            delivery_address: {
                type: "object",
                properties: {
                street: { type: "string" },
                city: { type: "string" },
                state: { type: "string" },
                country: { type: "string" },
                postal_code: { type: "string" }
                }
            }
        }
    },
    response: {
        200: {
        type: "object",
        properties: {
            message: { type: "string" },
            order: {
            type: "object",
            properties: {
                order_id: { type: "string" },
                order_number: { type: "string" },
                customer_id: { type: "string" },
                order_type: { type: "string" },
                order_status: { type: "string" },
                payment_status: { type: "string" },
                createdAt: { type: "string", format: "date-time" },
                payment: PaymentSchema,
                vendors: {
                type: "array",
                items: VendorSchema
                },
                items: {
                type: "array",
                items: OrderItemSchema
                }
            }
            }
        }
        },
        403: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { message: { type: "string" } } },
        500: { type: "object", properties: { message: { type: "string" }, error: { type: "object" } } }
    }
};

