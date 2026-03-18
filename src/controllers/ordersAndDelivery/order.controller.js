import mongoose from "mongoose";
import Cart from "../../models/cart/cart.model.js";
import Order from "../../models/ordersAndDelivery/orders.model.js";
import OrderItem from "../../models/ordersAndDelivery/orderItems.model.js";
import Payment from "../../models/subsAndPays/payments.model.js";
import PlatformFee from "../../models/platform/platformFee.model.js"; 
import DeliveryFee from "../../models/platform/deliveryFee.model.js";
import TaxConfig from "../../models/platform/tax.model.js";
import Discount from "../../models/platform/discount.model.js";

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

    // Calculate subtotal
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0
    );

    // ===================== Dynamic Delivery Fee =====================
    const deliveryFeeDoc = await DeliveryFee.findOne({ is_active: true })
      .sort({ createdAt: -1 })
      .session(session);
    const deliveryFee = deliveryFeeDoc ? deliveryFeeDoc.amount : 500;

    // ===================== Dynamic Tax Config =====================
    const taxConfigDoc = await TaxConfig.findOne({ is_active: true })
      .sort({ createdAt: -1 })
      .session(session);
    const taxRate = taxConfigDoc ? taxConfigDoc.vat_percentage : 7.5;
    const tax = subtotal * (taxRate / 100);

    // ===================== Dynamic Discount =====================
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
              ? (subtotal * discountDoc.value) / 100
              : discountDoc.value;
        }
      }
    }

    const totalAmount = subtotal + deliveryFee + tax - discount;

    // ===================== Platform Fee =====================
    const feeDoc = await PlatformFee.findOne().sort({ createdAt: -1 }).session(session);
    const platformFeePercentage = feeDoc ? feeDoc.current_fee_percentage : 10;
    const platformFee = (subtotal * platformFeePercentage) / 100;
    const vendorPayout = subtotal - platformFee;

    // ===================== Payment =====================
    const payment = await Payment.create(
      [
        {
          payer_user_id: userId,
          payee_organization_id: request.body.pharmacy_id,
          payment_type: "medication",
          amount: totalAmount,
          currency: "USD",
          payment_method: request.body.payment_method,
          payment_status: "pending",
          transaction_reference: `TX-${Date.now()}-${Math.random()
            .toString(36)
            .substring(2, 8)}`,
          payment_gateway: request.body.payment_gateway,
        },
      ],
      { session }
    );

    // ===================== Order =====================
    const order = await Order.create(
      [
        {
          order_number: `ORD-${Date.now()}`,
          customer_id: userId,
          pharmacy_id: request.body.pharmacy_id,
          order_type: request.body.order_type,
          order_status: "pending",
          payment_id: payment[0]._id,
          payment_status: request.body.payment_status,
          subtotal,
          delivery_fee: deliveryFee,
          tax,
          discount,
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
    const orderItems = cart.items.map((item) => ({
      order_id: order[0]._id,
      medication_id: item.medication_id,
      product_name: item.medication_id.name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.quantity * item.unit_price,
      status: "pending",
    }));

    await OrderItem.insertMany(orderItems, { session });

    // ===================== Cart Update =====================
    cart.status = "checked_out";
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    return reply.status(201).send({
      message: "Checkout successful",
      order: order[0],
      payment: payment[0],
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    request.log.error(error);
    return reply.status(500).send({ message: "Checkout failed", error });
  }
};
