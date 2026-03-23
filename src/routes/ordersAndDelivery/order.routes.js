import * as orderController from "../../controllers/ordersAndDelivery/order.controller.js";
import * as orderSchema from "../../schemas/ordersAndDelivery/order.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"
import { checkOrganization } from "../../middleware/checkOrg.middleware.js"

export default async function checkoutRoutes(fastify, options) {
    // ===================== Orders =====================

    fastify.post("/orders/checkout", { 
        preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
        schema: orderSchema.checkoutSchema
    }, orderController.checkout);

    fastify.get("/orders/user", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
        schema: orderSchema.getUserOrdersSchema
    }, orderController.getUserOrders);

    fastify.get("/orders/organization/:organization_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
        schema: orderSchema.getOrganizationOrdersSchema
    }, orderController.getOrganizationOrders);

    fastify.put("/orders/:orderId/update/:organization_id", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger],
        schema: orderSchema.updateOrderSchema
    }, orderController.updateOrder);
}


