import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    qty: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    priceAtAdd: {
      type: Number,
      required: true
    }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    items: {
      type: [cartItemSchema],
      default: []
    },
    currency: {
      type: String,
      default: "INR"
    }
  },
  {
    timestamps: true // ✅ handles createdAt & updatedAt automatically
  }
);

const Cart = mongoose.model("Cart", cartSchema);
export default Cart;
