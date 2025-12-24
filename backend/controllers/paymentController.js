import asyncHandler from "express-async-handler";
import Order from "../models/Order.js";
import { generateUPIQR } from "../utils/upiQR.js";

// Create UPI QR
export const createUPIPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const qr = await generateUPIQR({
    upiId: "yourupi@bank",
    name: "Your Store Name",
    amount: order.billingAmount,
    orderId: order._id
  });

  res.json({
    qr,
    amount: order.billingAmount,
    upiId: "yourupi@bank"
  });
});

// Confirm payment (manual / admin / user)
export const confirmPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.paymentStatus = "paid";
  order.orderStatus = "processing";
  await order.save();

  res.json({ message: "Payment confirmed", order });
});
