import mongoose from "mongoose";
import Cart from "../../models/cart/cart.model.js";
import Order from "../../models/ordersAndDelivery/orders.model.js";
import OrderItem from "../../models/ordersAndDelivery/orderItems.model.js";
import Payment from "../../models/subsAndPays/payments.model.js";
import PlatformFee from "../../models/platform/platformFee.model.js"; 
import DeliveryFee from "../../models/platform/deliveryFee.model.js";
import TaxConfig from "../../models/platform/tax.model.js";
import Discount from "../../models/platform/discount.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import MedicationInventory from "../../models/presAndMeds/medicationInv.model.js";
import crypto from "crypto";

const frontendFields = {
  "pharmacy_id": "64f1a2b3c4d5e6f789012345", 
  "order_type": "delivery", 
  "delivery_method": "doorstep", 
  "delivery_address": {
    "street": "12 Aba Road",
    "city": "Aba",
    "state": "Abia",
    "country": "Nigeria",
    "postal_code": "450103"
  },
  "payment_method": "card", 
  "payment_gateway": "paystack", 
  "payment_status": "pending", 
  "discount_code": "SUMMER25" 
}

// Checkout controller
export const checkout = async (request, reply) => {
  const userId = request.user._id;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const cart = await Cart.findOne({ user_id: userId, status: "active" })
      .populate("items.medication_id")
      .session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      return reply.status(400).send({ message: "Cart is empty" });
    }

    // Group items by pharmacy
    const itemsByPharmacy = cart.items.reduce((groups, item) => {
      if (!item.medication_id || !item.medication_id.organization_id) return groups;
      const pharmacyId = item.medication_id.organization_id.toString();
      if (!groups[pharmacyId]) groups[pharmacyId] = [];
      groups[pharmacyId].push(item);
      return groups;
    }, {});

    // Fetch global configs once
    const [deliveryFeeDoc, taxConfigDoc, feeDoc] = await Promise.all([
      DeliveryFee.findOne({ is_active: true }).sort({ createdAt: -1 }).session(session),
      TaxConfig.findOne({ is_active: true }).sort({ createdAt: -1 }).session(session),
      PlatformFee.findOne({ is_active: true }).sort({ createdAt: -1 }).session(session),
    ]);

    const deliveryFee = deliveryFeeDoc ? deliveryFeeDoc.amount : 500;
    const taxRate = taxConfigDoc ? taxConfigDoc.vat_percentage : 7.5;
    const platformFeePercentage = feeDoc ? feeDoc.current_fee_percentage : 10;

    const createdOrders = [];
    const createdPayments = [];

    // Compute cart-wide subtotal
    const cartSubtotal = cart.items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

    let discount = 0;
    if (request.body.discount_code) {
      const discountDoc = await Discount.findOne({
        code: request.body.discount_code,
        is_active: true,
      }).session(session);

      if (discountDoc) {
        const now = new Date();
        const withinRange =
          (!discountDoc.start_date || now >= discountDoc.start_date) &&
          (!discountDoc.end_date || now <= discountDoc.end_date);

        if (withinRange) {
          discount =
            discountDoc.discount_type === "percentage"
              ? (cartSubtotal * discountDoc.value) / 100
              : discountDoc.value;
        }
      }
    }


    for (const [pharmacyId, items] of Object.entries(itemsByPharmacy)) {
      try {
        // 🔑 Validate each item against live inventory
        for (const item of items) {
          const inventory = await MedicationInventory.findById(item.inventory_id).session(session);
          if (!inventory) {
            throw new Error("Medication inventory not found");
          }

          if (!["in_stock", "low_stock"].includes(inventory.status) || inventory.quantity_in_stock <= 0) {
            throw new Error("Medication is not available for purchase");
          }

          if (item.quantity > inventory.quantity_in_stock) {
            throw new Error("Requested quantity exceeds available stock");
          }

          // Decrement/reserve stock
          inventory.quantity_in_stock -= item.quantity;
          await inventory.save({ session });
        }

        // ===================== Subtotal =====================
        const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

        // ===================== Tax =====================
        const tax = subtotal * (taxRate / 100);

        // ===================== Discount =====================
        const pharmacyDiscount = cartSubtotal > 0 ? (subtotal / cartSubtotal) * discount : 0;

        const totalAmount = subtotal + deliveryFee + tax - pharmacyDiscount;

        // ===================== Platform Fee =====================
        const platformFee = (subtotal * platformFeePercentage) / 100;
        const vendorPayout = subtotal - platformFee;

        // ===================== Payment =====================
        const payment = await Payment.create(
          [
            {
              payer_user_id: userId,
              payee_organization_id: pharmacyId,
              payment_type: "medication",
              amount: totalAmount,
              currency: "USD",
              payment_method: request.body.payment_method,
              payment_status: "pending",
              transaction_reference: `TX-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
              payment_gateway: request.body.payment_gateway,
            },
          ],
          { session }
        );

        // ===================== Order =====================
        const order = await Order.create(
          [
            {
              order_number: `ORD-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
              customer_id: userId,
              pharmacy_id: pharmacyId,
              order_type: request.body.order_type,
              order_status: "pending",
              payment_id: payment[0]._id,
              payment_status: "pending",
              subtotal,
              delivery_fee: deliveryFee,
              tax,
              discount: pharmacyDiscount,
              total_amount: totalAmount,
              delivery_method: request.body.delivery_method,
              delivery_address: request.body.delivery_address,
              platform_fee_percentage: platformFeePercentage,
              platform_fee: platformFee,
              vendor_payout: vendorPayout,
            },
          ],
          { session }
        );

        // ===================== Order Items =====================
        const orderItems = items.map((i) => ({
          order_id: order[0]._id,
          medication_id: i.medication_id._id,
          product_name: i.medication_id.name,
          quantity: i.quantity,
          unit_price: i.unit_price,
          total_price: i.quantity * i.unit_price,
          status: "pending",
        }));

        await OrderItem.insertMany(orderItems, { session });

        createdOrders.push(order[0]);
        createdPayments.push(payment[0]);
      } catch (pharmacyError) {
        await session.abortTransaction();
        request.log.error(`Checkout failed for pharmacy ${pharmacyId}:`, pharmacyError);
        return reply.status(500).send({ message: "Checkout failed", error: pharmacyError });
      }
    }

    if (createdOrders.length === 0) {
      await session.abortTransaction();
      return reply.status(500).send({ message: "Checkout failed for all pharmacies" });
    }

    // ===================== Cart Update =====================
    cart.status = "pending_checkout";
    await cart.save({ session });

    await session.commitTransaction();

    return reply.status(201).send({
      message: "Checkout successful, proceed to payment.",
      results: createdOrders.map((order, idx) => ({
        order,
        payment: createdPayments[idx],
      })),
    });
  } catch (error) {
    await session.abortTransaction();
    request.log.error(error);
    return reply.status(500).send({ message: "Checkout failed", error });
  } finally {
    session.endSession();
  }
};

// Get orders for a user (customer) with pagination
export const getUserOrders = async (request, reply) => {
  try {
    const userId = request.user._id;
    const { status, startDate, endDate, page = 1, limit = 10 } = request.query;

    const filter = { customer_id: userId };

    if (status) filter.order_status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Convert page and limit to numbers
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch orders with pagination
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    // Get total count for pagination metadata
    const totalOrders = await Order.countDocuments(filter);

    return reply.code(200).send({
      orders,
      pagination: {
        total: totalOrders,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(totalOrders / limitNumber),
      },
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: "Failed to fetch user orders", error });
  }
};

// Get orders for an organization (pharmacy) with pagination
export const getOrganizationOrders = async (request, reply) => {
  try {
    const userId = request.user._id;
    const organization_id = request.organization_id;
    const { status, startDate, endDate, page = 1, limit = 10 } = request.query;

    // Check if org owner
    const org_owner = await Organization.findOne({
      _id: organization_id,
      created_by: userId,
    });

    // Check if org member with permission
    const org_member = await OrganizationMember.findOne({
      organization_id,
      user_id: userId,
    });

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("view_org_orders")) {
        return reply.code(403).send({ error: "You are not authorized to view organization orders." });
      }
    }

    // Build filter for orders
    const filter = { pharmacy_id: organization_id };
    if (status) filter.order_status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Pagination setup
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    const totalOrders = await Order.countDocuments(filter);

    return reply.code(200).send({
      orders,
      pagination: {
        total: totalOrders,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(totalOrders / limitNumber),
      },
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: "Failed to fetch organization orders", error });
  }
};

// Update order (organization only, with permission check)
export const updateOrder = async (request, reply) => {
  try {
    const { orderId } = request.params;
    const userId = request.user._id;
    const organization_id = request.organization_id;
    const updates = {};

    if (request.body.order_status !== undefined) updates.order_status = request.body.order_status;
    if (request.body.delivery_method !== undefined) updates.delivery_method = request.body.delivery_method;
    if (request.body.delivery_address !== undefined) updates.delivery_address = request.body.delivery_address;

    // Check permissions
    const [org_owner, org_member] = await Promise.all([
        Organization.findOne({ 
          _id: organization_id,
          created_by: userId, 
        }),
        OrganizationMember.findOne({ 
          organization_id,
          user_id: userId,
          status: "active" 
        })
    ]);

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("update_orders")) {
        return reply.code(403).send({ error: "You are not authorized to update orders." });
      }
    }

    const order = await Order.findOneAndUpdate(
      { _id: orderId, pharmacy_id: organization_id },
      updates,
      { new: true }
    );
   
    if (!order) {
      return reply.code(404).send({ message: "Order not found" });
    }

    return reply.code(200).send({ message: "Order updated", order });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: "Failed to update order", error });
  }
};
