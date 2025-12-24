import express from "express";
import { upload, uploadImage } from "../controllers/uploadController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/", protect, admin, upload.single("file"), uploadImage);

export default router;
