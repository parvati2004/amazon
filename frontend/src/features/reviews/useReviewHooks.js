// src/features/reviews/useReviewHooks.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { toast } from "react-toastify";

/**
 * Create or update review (multipart/form-data)
 * payload: { productId, rating, comment, sentiment, replaceImages (true/false), files: File[] }
 */
export const useCreateOrUpdateReview = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const { files = [], ...rest } = payload;
      const fd = new FormData();
      Object.entries(rest).forEach(([k, v]) => {
        if (typeof v !== "undefined" && v !== null) fd.append(k, String(v));
      });
      // append files under key "images" (upload.any accepts any file keys)
      files.forEach((f) => fd.append("images", f));
      const res = await api.post("/api/reviews", fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          // optional: you can surface progress in UI by passing onUploadProgress in payload if desired
        },
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success("Review saved");
      // invalidate product reviews cache
      if (variables?.productId) qc.invalidateQueries(["reviews", variables.productId]);
      // also you might want to invalidate product endpoint for ratingAvg etc
      if (variables?.productId) qc.invalidateQueries(["product", variables.productId]);
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || err?.message || "Failed to save review";
      toast.error(msg);
    },
  });
};

export const useProductReviews = (productId, enabled = !!productId) => {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => {
      const res = await api.get(`/api/reviews/product/${productId}`);
      return res.data;
    },
    enabled,
    staleTime: 1000 * 60 * 1, // 1 minute
  });
};
