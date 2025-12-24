// controllers/reviewController.js
import Review from "../models/Review.js";
import Product from "../models/Product.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

/* upload image buffer to cloudinary */
const uploadToCloudinary = (buffer, folder = "review-images") =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder }, (err, result) => {
      if (err) return reject(err);
      resolve({ url: result.secure_url, public_id: result.public_id });
    });
    streamifier.createReadStream(buffer).pipe(stream);
  });

/* helper: delete cloudinary image */
const destroyCloudinaryImage = async (public_id) => {
  if (!public_id) return;
  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (err) {
    console.warn("Cloudinary delete failed:", err?.message || err);
  }
};

/* normalize incoming req.files into an array of file objects */
const getIncomingFilesArray = (req) => {
  // If multer.fields used -> req.files is an object with keys
  if (req.files && !Array.isArray(req.files)) {
    // typical shape: { images: [file1, file2] }
    const arr = [];
    for (const k of Object.keys(req.files)) {
      if (Array.isArray(req.files[k])) arr.push(...req.files[k]);
      else arr.push(req.files[k]);
    }
    return arr;
  }
  // If multer.array used -> req.files is an array
  if (Array.isArray(req.files)) return req.files;
  // fallback empty
  return [];
};

/**
 * POST /api/reviews
 * multipart/form-data
 * fields: productId, rating, comment, sentiment, replaceImages (optional)
 * files: images (multiple)
 */
export const createOrUpdateReview = async (req, res) => {
  try {
    // NOTE: req.body will be populated by multer.fields + express.urlencoded
    const { productId, rating, comment = "", sentiment = "good", replaceImages } = req.body || {};

    // debug: uncomment if you need to inspect incoming request (optional)
   console.log("REQ.BODY:", req.body);
     console.log("REQ.FILES:", Object.keys(req.files || {}));

    // validate productId present
    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required" });
    }

    // normalize and validate as ObjectId
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid productId format" });
    }
    const productObjectId = new mongoose.Types.ObjectId(productId);

    // check product exists
    const productExists = await Product.findById(productObjectId).select("_id").lean();
    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
        debug: {
          productId,
          db: mongoose.connection.name,
          collection: Product.collection.collectionName
        }
      });
    }

    // auth
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // rating validation
    if (typeof rating === "undefined" || rating === null || String(rating).trim() === "") {
      return res.status(400).json({ success: false, message: "Rating is required" });
    }
    const parsedRating = Number(String(rating).trim());
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }
    const finalRating = Math.round(parsedRating);

    // collect files
    const incomingFiles = getIncomingFilesArray(req);

    // upload images if present
    const uploadedImages = [];
    for (const file of incomingFiles) {
      // multer memoryStorage -> file.buffer
      const buffer = file.buffer ?? file.data ?? null;
      if (!buffer) continue;
      const img = await uploadToCloudinary(buffer);
      uploadedImages.push(img);
    }

    // find existing review (one per user per product)
    let review = await Review.findOne({ product: productObjectId, user: req.user._id });

    const wantToReplace = String(replaceImages || "false").toLowerCase() === "true";

    if (review) {
      // update
      review.rating = finalRating;
      review.comment = comment;
      review.sentiment = sentiment;

      if (uploadedImages.length) {
        if (wantToReplace) {
          // delete old cloudinary images
          const old = review.images || [];
          await Promise.all(old.map((i) => destroyCloudinaryImage(i.public_id)));
          review.images = uploadedImages;
        } else {
          review.images = review.images.concat(uploadedImages);
        }
      }
      await review.save();
    } else {
      review = await Review.create({
        product: productObjectId,
        user: req.user._id,
        rating: finalRating,
        comment,
        sentiment,
        images: uploadedImages
      });
    }

    // recalc product ratingAvg & ratingCount
    const stats = await Review.aggregate([
      { $match: { product: productObjectId } },
      {
        $group: {
          _id: "$product",
          avg: { $avg: "$rating" },
          count: { $sum: 1 }
        }
      }
    ]);

    const ratingAvg = stats.length ? Number(stats[0].avg.toFixed(2)) : 0;
    const ratingCount = stats.length ? stats[0].count : 0;

    await Product.findByIdAndUpdate(productObjectId, { ratingAvg, ratingCount });

    return res.json({ success: true, review });
  } catch (err) {
    console.error("createOrUpdateReview error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * GET /api/reviews/product/:productId
 */
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid productId" });
    }

    const reviews = await Review.find({ product: new mongoose.Types.ObjectId(productId) })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.json({ success: true, results: reviews });
  } catch (err) {
    console.error("getProductReviews error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
