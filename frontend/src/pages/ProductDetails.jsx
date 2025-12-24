// src/pages/ProductDetails.jsx
import React from "react";
import { useParams } from "react-router-dom";
import ReviewForm from "../components/ReviewForm";
import ReviewsList from "../components/ReviewsList";

const ProductDetails = () => {
  const { id } = useParams(); // productId

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Product info can go here */}
      <div className="bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-semibold">Product Details</h1>
        <p className="text-gray-600">Reviews and ratings for this product</p>
      </div>

      {/* Review form */}
      <ReviewForm productId={id} />

      {/* Reviews list */}
      <ReviewsList productId={id} />
    </div>
  );
};

export default ProductDetails;
