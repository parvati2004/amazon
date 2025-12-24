// controllers/orderController.js
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

/**
 * POST /api/orders
 * Create a new order. Server snapshots product title/image/price at purchase time.
 * Request body: { items: [{ product: productId, qty }], shippingAddress, currency, paymentIntentId }
 */
export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress = {}, currency: reqCurrency, paymentIntentId } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "No order items provided" });
    }

    // Validate items structure
    for (const it of items) {
      if (!it.product || !mongoose.Types.ObjectId.isValid(it.product)) {
        return res.status(400).json({ success: false, message: "Each item must include a valid product id" });
      }
      if (!it.qty || typeof it.qty !== "number" || it.qty < 1) {
        return res.status(400).json({ success: false, message: "Each item must include a qty >= 1" });
      }
    }

    // Fetch all products involved (single query)
    const productIds = items.map(i => i.product);
    const products = await Product.find({ _id: { $in: productIds } });

    // Map products for quick lookup
    const productMap = new Map(products.map(p => [p._id.toString(), p]));

    const orderItems = [];
    let computedTotal = 0;
    let currency = reqCurrency || (products[0] && products[0].currency) || "INR";

    for (const it of items) {
      const prod = productMap.get(it.product.toString());
      if (!prod) {
        return res.status(400).json({ success: false, message: `Product not found: ${it.product}` });
      }

      const price = typeof prod.price === "number" ? prod.price : Number(prod.price || 0);
      const qty = Number(it.qty);
      const lineTotal = price * qty;

      orderItems.push({
        product: prod._id,
        title: prod.title,
        image: (Array.isArray(prod.images) && prod.images[0] && prod.images[0].url) ? prod.images[0].url : "",
        priceAtPurchase: price,
        qty
      });

      computedTotal += lineTotal;
      // prefer first product's currency if none provided
      if (!reqCurrency && prod.currency) currency = prod.currency;
    }

    const order = new Order({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      billingAmount: computedTotal,
      currency,
      paymentIntentId: paymentIntentId || "",
      paymentStatus: "pending",
      orderStatus: "created"
    });

    await order.save();

    return res.status(201).json({ success: true, order });
  } catch (err) {
    console.error("createOrder error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * GET /api/orders/myorders
 * Get orders for the logged-in user.
 */
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      // populate current product references for convenience (snapshot still available in items)
      .populate("items.product", "title price images")
      .exec();

    return res.json({ success: true, results: orders });
  } catch (err) {
    console.error("getMyOrders error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * GET /api/orders
 * Admin endpoint to get all orders.
 */
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .populate("items.product", "title price images")
      .sort({ createdAt: -1 })
      .exec();

    return res.json({ success: true, results: orders });
  } catch (err) {
    console.error("getOrders error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * PUT /api/orders/:id
 * Admin: update orderStatus and/or paymentStatus (and optionally other allowed fields).
 * Body: { orderStatus, paymentStatus }
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order id" });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Only update if provided and valid
    const validOrderStatuses = ["created", "processing", "shipped", "delivered", "cancelled"];
    const validPaymentStatuses = ["pending", "paid", "failed", "refunded"];

    if (orderStatus) {
      if (!validOrderStatuses.includes(orderStatus)) {
        return res.status(400).json({ success: false, message: `Invalid orderStatus. Allowed: ${validOrderStatuses.join(", ")}` });
      }
      order.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      if (!validPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({ success: false, message: `Invalid paymentStatus. Allowed: ${validPaymentStatuses.join(", ")}` });
      }
      order.paymentStatus = paymentStatus;
    }

    // Save and return updated order
    const updated = await order.save();
    return res.json({ success: true, order: updated });
  } catch (err) {
    console.error("updateOrderStatus error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * PUT /api/orders/:id/cancel
 * Cancel order: user may cancel their own order unless it's shipped/delivered; admin can cancel any order.
 */
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order id" });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // permission: owner or admin
    const isOwner = order.user.toString() === req.user._id.toString();
    const isAdmin = !!req.user.isAdmin;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: "Not authorized to cancel this order" });
    }

    if (["shipped", "delivered"].includes(order.orderStatus)) {
      return res.status(400).json({ success: false, message: "Order cannot be cancelled (already shipped/delivered)" });
    }

    order.orderStatus = "cancelled";
    // Optionally update paymentStatus/refund logic here if integrated with payments
    await order.save();

    return res.json({ success: true, message: "Order cancelled", orderId: order._id });
  } catch (err) {
    console.error("cancelOrder error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
