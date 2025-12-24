// src/pages/ProductPage.jsx
import React, { useEffect, useState } from "react";
import ReviewForm from "../components/ReviewForm";
import ReviewsList from "../components/ReviewsList";
import api from "../lib/api";
import { useQuery } from "@tanstack/react-query";

const useProduct = (productId) =>
  useQuery({
    queryKey: ["product", productId],
    queryFn: async () => {
      const res = await api.get(`/api/products/${productId}`);
      return res.data;
    },
    enabled: !!productId,
  });

const ProductPage = ({ productId }) => {
  const { data: productData } = useProduct(productId);
  const [existingReview, setExistingReview] = useState(null);

  // attempt to fetch existing review by current user (if any) using reviews endpoint and find one that matches user
  useEffect(() => {
    if (!productId) return;
    const fetch = async () => {
      try {
        const res = await api.get(`/api/reviews/product/${productId}`);
        if (res.data?.results) {
          // backend returns results with populated user name; find review by current user id (backend also supports findOne)
          // but here we'll attempt to get existing if any by looking for review.user._id === current user id in localStorage
          const raw = localStorage.getItem("auth");
          const me = raw ? JSON.parse(raw)?.user : null;
          if (me) {
            const mine = res.data.results.find((r) => String(r.user?._id) === String(me._id));
            setExistingReview(mine || null);
          }
        }
      } catch (err) {
        // ignore
      }
    };
    fetch();
  }, [productId]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="bg-white p-6 rounded shadow-sm">
        <h1 className="text-2xl font-semibold">{productData?.product?.name || "Product"}</h1>
        <p className="text-gray-600">{productData?.product?.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <ReviewForm productId={productId} existingReview={existingReview} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-3">Reviews</h3>
          <ReviewsList productId={productId} />
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
