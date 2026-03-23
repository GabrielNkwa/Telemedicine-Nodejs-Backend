import parseImageUpload from "../../middleware/imageUpload.middleware.js";
import * as deliveryController from "../../controllers/ordersAndDelivery/deliveries.controller.js";
import * as deliveriesSchema from "../../schemas/ordersAndDelivery/deliveries.schema.js"
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import { checkOrganization } from "../../middleware/checkOrg.middleware.js";

export default async function deliveryRoutes(fastify, options) {
  // ===================== User Deliveries =====================

    fastify.get("/orders/deliveries/user", {
        preHandler: [
            fastify.authenticate,
            checkUserProfile,
            checkActiveRole,
            dataAccessLogger
        ],
        schema: deliveriesSchema.getUserDeliveriesSchema
    }, deliveryController.getUserDeliveries);

    fastify.put("/orders/deliveries/user/:deliveryId/update", {
        preHandler: [
            fastify.authenticate,
            checkUserProfile,
            checkActiveRole,
            dataAccessLogger
        ],
        schema: deliveriesSchema.updateUserDeliverySchema
    }, async (request, reply) => {
        await parseImageUpload(request); // handle signature uploads
        return deliveryController.updateUserDelivery(request, reply);
    });

    // ===================== Organization Deliveries =====================

    fastify.get("/orders/deliveries/organization/:organization_id", {
        preHandler: [
            fastify.authenticate,
            checkUserProfile,
            checkActiveRole,
            checkOrganization,
            dataAccessLogger
        ],
        schema: deliveriesSchema.getOrganizationDeliveriesSchema
    }, deliveryController.getOrganizationDeliveries);

    fastify.put("/orders/deliveries/:deliveryId/update/:organization_id", {
        preHandler: [
            fastify.authenticate,
            checkUserProfile,
            checkActiveRole,
            checkOrganization,
            dataAccessLogger
        ],
        schema: deliveriesSchema.updateOrganizationDeliverySchema
    }, async (request, reply) => {
        await parseImageUpload(request); // handle proof photo uploads
        return deliveryController.updateOrganizationDelivery(request, reply);
    });
}
