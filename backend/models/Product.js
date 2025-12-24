// models/Product.js
import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  public_id: { type: String, required: true },
  alt: { type: String, default: "" }
}, { _id: false });

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true, index: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  images: [imageSchema],
  category: { type: String, default: "" },
  tags: [String],
  attributes: mongoose.Schema.Types.Mixed,
  stock: { type: Number, default: 0 },
  sku: { type: String, default: "" },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

// text index for searching title/description/category/tags
productSchema.index({
  title: "text",
  description: "text",
  category: "text",
  tags: "text"
});

const Product = mongoose.model("Product", productSchema);
export default Product;
