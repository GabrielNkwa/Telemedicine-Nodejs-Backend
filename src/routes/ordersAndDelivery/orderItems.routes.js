import * as orderController from "../../controllers/ordersAndDelivery/orderitems.controller.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import { checkOrganization } from "../../middleware/checkOrg.middleware.js"

export default async function OrderRoutes(fastify, option) {
    
    fastify.get("/orders/items/user", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger]
    }, orderController.getUserOrderItems);

    fastify.get("/orders/items/organization/:organization_id ", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger]
    }, orderController.getOrganizationOrderItems);

    fastify.put("/orders/items/:itemId/organization/:organization_id ", {
        preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, checkOrganization, dataAccessLogger]
    }, orderController.updateOrderItem);
  
}
