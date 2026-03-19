import * as orderController from "../../controllers/ordersAndDelivery/orderitems.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";

export default async function orgOrderRoutes(fastify, option) {
    
    fastify.get("/order-items/user", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.getUserOrderItems);

    fastify.get("/order-items/organization", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.getOrganizationOrderItems);

    fastify.put("/order-items/:itemId/organization", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.updateOrderItem);
  
}
