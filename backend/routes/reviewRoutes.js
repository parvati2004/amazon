// routes/reviewRoutes.js
import express from "express";
import upload from "../middleware/upload.js";
import { createOrUpdateReview, getProductReviews } from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  upload.any(),   // 🔥 THIS FIXES EVERYTHING
  protect,
  createOrUpdateReview
);

router.get("/product/:productId", getProductReviews);

export default router;
