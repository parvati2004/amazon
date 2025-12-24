// src/components/ReviewsList.jsx
import React from "react";
import { useProductReviews } from "../features/reviews/useReviewHooks";

const ReviewsList = ({ productId }) => {
  const { data, isLoading, isError } = useProductReviews(productId);

  if (!productId) return null;
  if (isLoading) return <div>Loading reviews...</div>;
  if (isError) return <div>Failed to load reviews</div>;

  const reviews = data?.results || [];

  if (!reviews.length) return <div className="text-gray-500">No reviews yet</div>;

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <div key={r._id} className="p-4 bg-white rounded shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-semibold">{r.user?.name || "Anonymous"}</div>
              <div className="text-sm text-gray-500">{new Date(r.createdAt).toLocaleString()}</div>
            </div>
            <div className="text-yellow-500 font-semibold">{r.rating}★</div>
          </div>

          <p className="mt-2">{r.comment}</p>

          {r.images && r.images.length > 0 && (
            <div className="mt-3 flex gap-2 flex-wrap">
              {r.images.map((img) => (
                <img key={img.public_id || img.url} src={img.url} alt="review" className="w-24 h-24 object-cover rounded border" />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ReviewsList;
