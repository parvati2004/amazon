// controllers/productController.js
import Product from "../models/Product.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import slugify from "slugify";

/** helper: upload buffer to cloudinary (returns {url, public_id}) */
const uploadBufferToCloudinary = (buffer, folder = "products") =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, public_id: result.public_id });
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });

/** GET /api/products?q=search&page=1&limit=20&category=...&tag=... */
export const getProducts = async (req, res) => {
  try {
    const { q, page = 1, limit = 20, category, tag } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const perPage = Math.min(100, parseInt(limit, 10) || 20);

    const filter = {};
    if (q) {
      filter.$text = { $search: q };
    }
    if (category) filter.category = category;
    if (tag) filter.tags = tag;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * perPage)
        .limit(perPage),
      Product.countDocuments(filter)
    ]);

    res.json({
      success: true,
      page: pageNum,
      perPage,
      total,
      results: products
    });
  } catch (err) {
    console.error("getProducts error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/** GET /api/products/:id */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, product });
  } catch (err) {
    console.error("getProductById error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/** POST /api/products  (admin) - supports multipart/form-data with field "images" */
export const createProduct = async (req, res) => {
  try {
    const {
      title,
      description = "",
      price,
      category = "",
      stock = 0,
      sku = "",
      tags = "[]",
      attributes = "{}",
      currency = "INR"
    } = req.body;

    if (!title || !price) {
      return res.status(400).json({ success: false, message: "Title and price are required" });
    }

    // parse optional JSON fields if sent as strings
    const parsedTags = typeof tags === "string" ? JSON.parse(tags) : tags;
    const parsedAttributes = typeof attributes === "string" ? JSON.parse(attributes) : attributes;

    // generate slug and ensure uniqueness
    let baseSlug = slugify(title, { lower: true, strict: true }).slice(0, 120);
    let slug = baseSlug;
    let counter = 0;
    while (await Product.findOne({ slug })) {
      counter += 1;
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}-${counter}`;
      if (counter > 5) break;
    }

    const product = new Product({
      title, slug, description, price, category, stock, sku,
      tags: parsedTags, attributes: parsedAttributes, currency,
      createdBy: req.user ? req.user._id : undefined
    });

    // handle image uploads (req.files from multer memory storage)
    if (req.files && req.files.length) {
      const uploaded = [];
      for (const file of req.files) {
        const { url, public_id } = await uploadBufferToCloudinary(file.buffer, "products");
        uploaded.push({ url, public_id, alt: file.originalname || "" });
      }
      product.images = uploaded;
    }

    await product.save();
    res.status(201).json({ success: true, product });
  } catch (err) {
    console.error("createProduct error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/** PUT /api/products/:id (admin) - supports new images upload and body updates
 * To remove images: send body.removePublicIds: ["public_id1", ...]
 */
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    // merge allowed fields
    const allowed = ["title", "description", "price", "category", "stock", "sku", "tags", "attributes", "currency"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        // parse if needed
        if ((key === "tags" || key === "attributes") && typeof req.body[key] === "string") {
          try {
            product[key] = JSON.parse(req.body[key]);
          } catch {
            product[key] = req.body[key];
          }
        } else {
          product[key] = req.body[key];
        }
      }
    }

    // update slug if title changed
    if (req.body.title && req.body.title !== product.title) {
      const baseSlug = slugify(req.body.title, { lower: true, strict: true }).slice(0, 120);
      let slug = baseSlug;
      let counter = 0;
      while (await Product.findOne({ slug, _id: { $ne: product._id } })) {
        counter++;
        slug = `${baseSlug}-${Date.now().toString().slice(-4)}-${counter}`;
        if (counter > 5) break;
      }
      product.slug = slug;
    }

    // remove images if requested
    const removePublicIds = req.body.removePublicIds ? JSON.parse(req.body.removePublicIds || "[]") : [];
    if (Array.isArray(removePublicIds) && removePublicIds.length) {
      for (const pid of removePublicIds) {
        try {
          await cloudinary.uploader.destroy(pid);
        } catch (err) {
          console.warn("cloudinary destroy error", err);
        }
        // remove from product.images
        product.images = product.images.filter(img => img.public_id !== pid);
      }
    }

    // add newly uploaded images
    if (req.files && req.files.length) {
      for (const file of req.files) {
        const { url, public_id } = await uploadBufferToCloudinary(file.buffer, "products");
        product.images.push({ url, public_id, alt: file.originalname || "" });
      }
    }

    const updated = await product.save();
    res.json({ success: true, product: updated });
  } catch (err) {
    console.error("updateProduct error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/** DELETE /api/products/:id (admin) - remove product and images from cloud */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // delete images from cloudinary (best-effort)
    for (const img of product.images) {
      try {
        await cloudinary.uploader.destroy(img.public_id);
      } catch (err) {
        console.warn("cloudinary destroy error for", img.public_id, err);
      }
    }

    // ✅ Mongoose v7 compatible delete
    await Product.deleteOne({ _id: product._id });

    res.json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    console.error("deleteProduct error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

