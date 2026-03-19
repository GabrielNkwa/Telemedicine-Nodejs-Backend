import OrderItem from "../../models/ordersAndDelivery/orderItems.model.js";
import Order from "../../models/ordersAndDelivery/orders.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";



// Get order items for a user
export const getUserOrderItems = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { orderId, status } = request.query;

        const filter = { customer_id: userId };
        if (orderId) filter.order_id = orderId;
        if (status) filter.status = status;

        const items = await OrderItem.find(filter).sort({ createdAt: -1 });
        return reply.code(200).send(items);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to fetch user order items", error });
    }
};

// Get order items for an organization
export const getOrganizationOrderItems = async (request, reply) => {
    try {
        const userId = request.user._id;
        const organization_id = request.organization_id;
        const { orderId, status } = request.query;

        // Check permissions
        const [org_owner, org_member] = await Promise.all([
            Organization.findOne({ 
                _id: organization_id, 
                created_by: userId 
            }),
            OrganizationMember.findOne({ 
                organization_id, 
                user_id: userId, 
                status: "active" 
            })
        ]);

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("view_org_order_items")) {
                return reply.code(403).send({ error: "You are not authorized to view organization order items." });
            }
        }

        const filter = { pharmacy_id: organization_id };
        if (orderId) filter.order_id = orderId;
        if (status) filter.status = status;

        const items = await OrderItem.find(filter).sort({ createdAt: -1 });
        return reply.code(200).send(items);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to fetch organization order items", error });
    }
};

// Update order item (organization only, with permission check)
export const updateOrderItem = async (request, reply) => {
    try {
        const { itemId } = request.params;
        const userId = request.user._id;
        const organization_id = request.organization_id;

        // Whitelist allowed update fields
        const allowedFields = ["status"];
        const updates = {};
        for (const field of allowedFields) {
            if (request.body[field] !== undefined) {
                updates[field] = request.body[field];
            }
        }

        const [org_owner, org_member] = await Promise.all([
            Organization.findOne({ 
                _id: organization_id, 
                created_by: userId 
            }),
            OrganizationMember.findOne({ 
                organization_id, 
                user_id: userId, 
                status: "active" 
            })
        ]);

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("update_order_items")) {
                return reply.code(403).send({ error: "You are not authorized to update order items." });
            }
        }

        // Scope update to organization's order items
        const item = await OrderItem.findOneAndUpdate(
            { _id: itemId, pharmacy_id: organization_id },
            updates,
            { new: true }
        );

        if (!item) {
            return reply.code(404).send({ message: "Order item not found" });
        }

        return reply.code(200).send({ message: "Order item updated", item });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ message: "Failed to update order item", error });
    }
};
