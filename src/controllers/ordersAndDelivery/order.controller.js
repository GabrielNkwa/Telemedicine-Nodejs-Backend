import mongoose from "mongoose";
import Cart from "../../models/cart/cart.model.js";
import Order from "../../models/ordersAndDelivery/orders.model.js";
import OrderItem from "../../models/ordersAndDelivery/orderItems.model.js";
import Payment from "../../models/subsAndPays/payments.model.js";
import PlatformFee from "../../models/platform/platformFee.model.js"; 
import DeliveryFee from "../../models/platform/deliveryFee.model.js";
import TaxConfig from "../../models/platform/tax.model.js";
import Discount from "../../models/platform/discount.model.js";
import orgDeliveryFee from "../../models/organizations/orgDeliveryFee.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import MedicationInventory from "../../models/presAndMeds/medicationInv.model.js";
import crypto from "crypto";
import { sendEmail } from '../../utils/email.js';
import fs from "fs";
import path from "path";

// Load template once at startup
const orderConfirmationTemplate = fs.readFileSync(
  path.resolve("src/mails/orderConfirmation.html"),
  "utf8"
);

export const checkout = async (request, reply) => {
  const userId = request.user._id;
  const user = request.user;
  const session = await mongoose.startSession();
  let transactionCommitted = false;
  session.startTransaction();

  try {
    const cart = await Cart.findOne({ user_id: userId, status: "active" })
      .populate("items.medication_id")
      .session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      return reply.status(400).send({ message: "Cart is empty" });
    }

    // Fetch configs
    const [deliveryFeeDoc, taxConfigDoc, feeDoc] = await Promise.all([
      DeliveryFee.findOne({ is_active: true }).sort({ createdAt: -1 }).session(session),
      TaxConfig.findOne({ is_active: true }).sort({ createdAt: -1 }).session(session),
      PlatformFee.findOne({ is_active: true }).sort({ createdAt: -1 }).session(session),
    ]);

    const defaultDeliveryFee = deliveryFeeDoc ? deliveryFeeDoc.amount : 20;
    const taxRate = taxConfigDoc ? taxConfigDoc.vat_percentage : 7.5;
    const platformFeePercentage = feeDoc ? feeDoc.current_fee_percentage : 10;

    // Validate inventory for all items
    for (const item of cart.items) {
      const inventory = await MedicationInventory.findById(item.inventory_id).session(session);
      if (!inventory || inventory.quantity_in_stock < item.quantity) {
        throw new Error(
          `Medication "${item.medication_id?.medication_name || item.inventory_id}" not available or insufficient stock (requested: ${item.quantity}, available: ${inventory?.quantity_in_stock ?? 0})`
        );
      }
      inventory.quantity_in_stock -= item.quantity;
      await inventory.save({ session });
    }

    // Compute cart-wide totals
    const subtotal = cart.items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
    let discount = 0;

    if (request.body.discount_code) {
      const discountDoc = await Discount.findOne({ code: request.body.discount_code, is_active: true }).session(session);
      if (discountDoc) {
        const now = new Date();
        const withinRange =
          (!discountDoc.start_date || now >= discountDoc.start_date) &&
          (!discountDoc.end_date || now <= discountDoc.end_date);

        if (withinRange) {
          discount = discountDoc.discount_type === "percentage"
            ? (subtotal * discountDoc.value) / 100
            : discountDoc.value;
        }
      }
    }

    // Tax
    const tax = subtotal * (taxRate / 100);
    
    // Group items by vendor
    const itemsByOrg = cart.items.reduce((groups, item) => {
      const orgId = item.medication_id.organization_id.toString();
      if (!groups[orgId]) groups[orgId] = [];
      groups[orgId].push(item);
      return groups;
    }, {});
    
    // Fetch vendor-specific delivery fees
    const vendorDeliveryFees = await orgDeliveryFee.find({
      organization_id: { $in: Object.keys(itemsByOrg) },
      is_active: true
    }).session(session);
    
    const deliveryFeeMap = vendorDeliveryFees.reduce((map, fee) => {
      map[fee.organization_id.toString()] = fee.amount;
      return map;
    }, {});

    // Build vendor breakdown
    const vendors = Object.entries(itemsByOrg).map(([orgId, items]) => {
      const orgSubtotal = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
      const orgPlatformFee = (orgSubtotal * platformFeePercentage) / 100;
      const orgVendorPayout = orgSubtotal - orgPlatformFee;
      const vendorDeliveryFeeAmount = deliveryFeeMap[orgId] || defaultDeliveryFee;

      return {
        organization_id: orgId,
        subtotal: orgSubtotal,
        platform_fee: orgPlatformFee,
        vendor_payout: orgVendorPayout,
        delivery_fee: vendorDeliveryFeeAmount,
        delivery_status: "pending"
      };
    });

    // Total delivery fee = sum of vendor-specific fees
    const totalDeliveryFee = vendors.reduce((sum, v) => sum + v.delivery_fee, 0);

    // Totals
    const totalAmount = subtotal + totalDeliveryFee + tax - discount;
    const platformFee = (subtotal * platformFeePercentage) / 100;
    const vendorPayout = subtotal - platformFee;

    const vendorPayments = vendors.map(v => ({
      organization_id: v.organization_id,
      subtotal: v.subtotal,
      platform_fee: v.platform_fee,
      vendor_payout: v.vendor_payout,
      payout_status: "pending"
    }));

    // Create single Payment
    const payment = await Payment.create([{
      payer_user_id: userId,
      payer_organization_id: user.payer_organization_id || null,
      payment_type: "medication",
      amount: totalAmount,
      currency: "NGN",
      // payment_method: request.body.payment_method,
      payment_status: "pending",
      transaction_reference: `TX-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
      // payment_gateway: request.body.payment_gateway,
      vendor_payments: vendorPayments
    }], { session });

    // Create single Order with vendor breakdown and delivery info
    const order = await Order.create([{
      order_number: `ORD-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      customer_id: userId,
      order_type: request.body.order_type,
      order_status: "pending",
      payment_id: payment[0]._id,
      payment_status: "pending",
      subtotal,
      delivery_fee: totalDeliveryFee,
      tax,
      discount,
      total_amount: totalAmount,
      delivery_method: request.body.delivery_method,
      delivery_address: request.body.delivery_address, // structured object
      platform_fee_percentage: platformFeePercentage,
      platform_fee: platformFee,
      vendor_payout: vendorPayout,
      vendors
    }], { session });

    // Insert all items into OrderItem
    const orderItems = cart.items.map(i => ({
      order_id: order[0]._id,
      organization_id: i.medication_id.organization_id,
      medication_id: i.medication_id._id,
      product_name: i.medication_id.medication_name,
      quantity: i.quantity,
      unit_price: i.unit_price,
      total_price: i.quantity * i.unit_price,
      status: "pending",
    }));

    await OrderItem.insertMany(orderItems, { session });

    // Update cart
    cart.status = "pending_checkout";
    await cart.save({ session });

    // Load HTML template
    let EmailHtmlTemplate = orderConfirmationTemplate;

    // Build table rows dynamically
    let rowsHtml = "";
    for (const item of cart.items) {
      const imageUrl = (
        Array.isArray(item.medication_id.image_url) &&
        item.medication_id.image_url.length > 0
      ) ? item.medication_id.image_url[0].url : "";
      
      rowsHtml += `
        <tr>
          <td>${imageUrl ? `<img src="${imageUrl}" alt="${item.product_name}-image" width="40" height="40" style="object-fit:cover;border-radius:5px;">` : ""}</td>
          <td>${item.medication_id.medication_name}</td>
          <td>${item.quantity}</td>
          <td>₦${item.unit_price.toFixed(2)}</td>
          <td>₦${(item.quantity * item.unit_price).toFixed(2)}</td>
        </tr>
      `;
    }

    const firstName = user.profile?.first_name || "";
    const lastName = user.profile?.last_name || "";
    const userName = `${firstName} ${lastName}`.trim() || "User";

    // Replace placeholders
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{orderNumber}}", order[0].order_number);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{orderDate}}", new Date(order[0].createdAt).toLocaleString());
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{orderRows}}", rowsHtml);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{subtotal}}", subtotal.toFixed(2));
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{tax}}", tax.toFixed(2));
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{deliveryFee}}", totalDeliveryFee.toFixed(2));
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{userName}}", userName);
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{discount}}", discount.toFixed(2));
    EmailHtmlTemplate = EmailHtmlTemplate.replace("{{orderTotal}}", order[0].total_amount.toFixed(2));

    await session.commitTransaction();
    transactionCommitted = true;
    
    try {
      // Send email
      await sendEmail({
        to: user.email,
        subject: `Order Confirmation - ${order[0].order_number}`,
        html: EmailHtmlTemplate
      });
    } catch (err) {
      request.log.warn({ err, orderId: order[0]._id }, "Order created but confirmation email failed");
    }


    return reply.status(201).send({
      message: "Checkout successful, proceed to payment.",
      order: order[0],
      payment: payment[0],
    });
  } catch (error) {
    if (!transactionCommitted && session.inTransaction()) {
      await session.abortTransaction();
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Checkout failed", error });
  } finally {
    session.endSession();
  }
};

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

    // Fetch orders with pagination and populate related fields
    const orders = await Order.find(filter)
      .populate("payment_id") // include payment details
      .populate("vendors.organization_id") // include vendor organization info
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

// Get orders for an organization with pagination
export const getOrganizationOrders = async (request, reply) => {
  try {
    const userId = request.user._id;
    const organization_id = request.organization_id || request.params.organization_id;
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
      status: "active",
    });

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("view_org_orders")) {
        return reply.code(403).send({ error: "You are not authorized to view organization orders." });
      }
    }

    // Build filter for orders: look inside vendors array
    const filter = { "vendors.organization_id": organization_id };
    if (status) filter["vendors.delivery_status"] = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Pagination setup
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch orders
    const orders = await Order.find(filter)
      .populate("payment_id")
      .populate("vendors.organization_id")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    // Restrict each order to this org’s vendor slice and items
    const sanitizedOrders = await Promise.all(
      orders.map(async (order) => {
        const vendorData = order.vendors.filter(
          (v) => v.organization_id.toString() === organization_id.toString()
        );

        const items = await OrderItem.find({
          order_id: order._id,
          organization_id: organization_id,
        });

        return {
          order_id: order.order_id,
          order_number: order.order_number,
          customer_id: order.customer_id,
          order_type: order.order_type,
          order_status: order.order_status,
          payment_status: order.payment_status,
          createdAt: order.createdAt,
          payment: order.payment_id,
          vendors: vendorData,
          items,
        };
      })
    );

    const totalOrders = await Order.countDocuments(filter);

    return reply.code(200).send({
      orders: sanitizedOrders,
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
    const orderId = request.params.id;
    const userId = request.user._id;
    const organization_id = request.organization_id || request.params.organization_id;

    // Collect updates
    const updates = {};
    if (request.body.delivery_status !== undefined) {
      updates["vendors.$.delivery_status"] = request.body.delivery_status;
    }
    // Optionally allow vendor to update delivery method/address if relevant
    if (request.body.delivery_method !== undefined) {
      updates.delivery_method = request.body.delivery_method;
    }
    if (request.body.delivery_address !== undefined) {
      updates.delivery_address = request.body.delivery_address;
    }

    // Check permissions
    const [org_owner, org_member] = await Promise.all([
      Organization.findOne({ _id: organization_id, created_by: userId }),
      OrganizationMember.findOne({ organization_id, user_id: userId, status: "active" })
    ]);

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("update_orders")) {
        return reply.code(403).send({ error: "You are not authorized to update orders." });
      }
    }

    // Update only the vendor slice for this organization
    const order = await Order.findOneAndUpdate(
      { _id: orderId, "vendors.organization_id": organization_id },
      { $set: updates },
      { new: true }
    )
      .populate("payment_id")
      .populate("vendors.organization_id");

    if (!order) {
      return reply.code(404).send({ message: "Order not found" });
    }

    // Sanitize response: only return this org’s vendor slice and items
    const vendorData = order.vendors.filter(
      (v) => v.organization_id.toString() === organization_id.toString()
    );
    const items = await OrderItem.find({
      order_id: order._id,
      organization_id: organization_id,
    });

    return reply.code(200).send({
      message: "Order updated",
      order: {
        order_id: order.order_id,
        order_number: order.order_number,
        customer_id: order.customer_id,
        order_type: order.order_type,
        order_status: order.order_status,
        payment_status: order.payment_status,
        createdAt: order.createdAt,
        payment: order.payment_id,
        vendors: vendorData,
        items,
      },
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: "Failed to update order", error });
  }
};

