// src/components/ReviewForm.jsx
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useCreateOrUpdateReview } from "../features/reviews/useReviewHooks";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const RatingStars = ({ value, onChange }) => {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex gap-1">
      {stars.map((s) => {
        const btnClass =
          value >= s
            ? "px-2 py-1 rounded-md text-sm bg-yellow-400"
            : "px-2 py-1 rounded-md text-sm bg-gray-200";
        return (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            className={btnClass}
          >
            {s}★
          </button>
        );
      })}
    </div>
  );
};

const ReviewForm = ({ productId, existingReview }) => {
  const { user } = useSelector((s) => s.auth || { user: null });
  const mutation = useCreateOrUpdateReview();
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      rating: existingReview?.rating || 5,
      comment: existingReview?.comment || "",
      sentiment: existingReview?.sentiment || "good",
      replaceImages: false,
    },
  });

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const p = files.map((f) => URL.createObjectURL(f));
    setPreviews(p);
    return () => p.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  useEffect(() => {
    if (existingReview) {
      setValue("rating", existingReview.rating ?? 5);
      setValue("comment", existingReview.comment ?? "");
      setValue("sentiment", existingReview.sentiment ?? "good");
    }
  }, [existingReview, setValue]);

  const onFileChange = (e) => {
    const chosen = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...chosen].slice(0, 6));
  };

  const removeFileAt = (idx) =>
    setFiles((s) => s.filter((_, i) => i !== idx));

  const onSubmit = async (data) => {
    if (!productId) return toast.error("Missing productId");
    if (!user) return toast.error("You must be logged in to post a review");

    const payload = {
      productId,
      rating: data.rating,
      comment: data.comment,
      sentiment: data.sentiment,
      replaceImages: data.replaceImages ? "true" : "false",
      files,
    };

    try {
      await mutation.mutateAsync(payload);
      setFiles([]);
      toast.success("Review saved");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Save failed"
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="p-4 bg-white rounded-lg shadow-sm space-y-4"
    >
      {/* form content unchanged */}
    </form>
  );
};

export default ReviewForm;
