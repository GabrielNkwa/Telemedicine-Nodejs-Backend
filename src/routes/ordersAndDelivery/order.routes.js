import * as orderController from "../../controllers/ordersAndDelivery/order.controller.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function checkoutRoutes(fastify, options) {
    // ===================== Orders =====================

    fastify.post("/orders/checkout", { 
        preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ]
    }, orderController.checkout);

    fastify.get("/orders/user", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.getUserOrders);

    fastify.get("/orders/organization", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.getOrganizationOrders);

    fastify.put("/orders/:orderId/update", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.updateOrder);
}


