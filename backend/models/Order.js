// models/Order.js
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, // optional ref to product
  title: { type: String, required: true },
  image: { type: String, default: "" },
  priceAtPurchase: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: { type: [orderItemSchema], required: true, validate: v => Array.isArray(v) && v.length > 0 },
  shippingAddress: { type: mongoose.Schema.Types.Mixed, default: {} },
  billingAmount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
  orderStatus: { type: String, enum: ["created", "processing", "shipped", "delivered", "cancelled"], default: "created" },
  paymentIntentId: { type: String, default: "" }
}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);
export default Order;
