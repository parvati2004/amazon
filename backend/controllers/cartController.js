// controllers/cartController.js
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import mongoose from "mongoose";

/**
 * GET /api/cart        -> get current user's cart
 * POST /api/cart/add   -> { productId, qty }
 * PUT  /api/cart/item  -> { productId, qty } update qty
 * DELETE /api/cart/item -> { productId } remove item
 * POST /api/cart/clear  -> clear cart
 */

export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product", "title price images currency");
    return res.json({ success: true, cart });
  } catch (err) {
    console.error("getCart error", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId, qty = 1 } = req.body;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }
    const product = await Product.findById(productId).select("price currency");
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx > -1) {
      cart.items[idx].qty += Number(qty);
    } else {
      cart.items.push({ product: product._id, qty: Number(qty), priceAtAdd: product.price });
    }
    cart.currency = product.currency || cart.currency;
    await cart.save();
    return res.json({ success: true, cart });
  } catch (err) {
    console.error("addToCart error", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { productId, qty } = req.body;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx === -1) return res.status(404).json({ success: false, message: "Item not found in cart" });

    if (Number(qty) <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].qty = Number(qty);
    }
    await cart.save();
    return res.json({ success: true, cart });
  } catch (err) {
    console.error("updateCartItem error", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (i) => i.product.toString() !== productId
    );

    await cart.save();
    return res.json({ success: true, cart });
  } catch (err) {
    console.error("removeCartItem error", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


export const clearCart = async (req, res) => {
  try {
    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } }, { upsert: true });
    return res.json({ success: true });
  } catch (err) {
    console.error("clearCart error", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
