import express from "express";
import { protect, admin } from "../middleware/authMiddleware.js";
import {
  createUPIPayment,
  confirmPayment
} from "../controllers/paymentController.js";

const router = express.Router();

router.post("/upi", protect, createUPIPayment);

// Admin OR verification step
router.post("/confirm", protect, admin, confirmPayment);

export default router;
