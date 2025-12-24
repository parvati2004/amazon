import asyncHandler from "express-async-handler";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

// multer temp storage
const storage = multer.diskStorage({});
export const upload = multer({ storage });

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }
  const filePath = req.file.path;
  const result = await cloudinary.uploader.upload(filePath, { folder: "products" });
  // delete temp file
  fs.unlinkSync(filePath);
  res.json({ url: result.secure_url, public_id: result.public_id });
});
