// routes/orderRoutes.js
import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrders,
  updateOrderStatus,
  cancelOrder
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// create order (authenticated user)
router.post("/", protect, createOrder);

// get current user's orders
router.get("/myorders", protect, getMyOrders);

// admin: get all orders
router.get("/", protect, admin, getOrders);

// admin: update order status/payment status
router.put("/:id", protect, admin, updateOrderStatus);

// cancel order: owner or admin (protect ensures user attached)
router.put("/:id/cancel", protect, cancelOrder);

export default router;
