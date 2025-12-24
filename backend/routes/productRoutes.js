// routes/productRoutes.js
import express from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// public search/list endpoint
router.get("/", getProducts);

// product detail
router.get("/:id", getProductById);

// admin create (multipart/form-data) - field name "images"
router.post("/", protect, admin, upload.array("images", 6), createProduct);

// admin update (multipart/form-data) - optionally upload new images with "images"
// to remove existing images include `removePublicIds` in body (JSON array string)
router.put("/:id", protect, admin, upload.array("images", 6), updateProduct);

// admin delete
router.delete("/:id", protect, admin, deleteProduct);

export default router;
