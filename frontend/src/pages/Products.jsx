// src/pages/Products.jsx
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  useGetProducts,
  useDeleteProduct,
} from "../features/products/productHooks";
import ProductCard from "../components/ProductCard";
import { toast } from "react-toastify";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const qParam = searchParams.get("q") || "";
  const pageParam = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 12);

  const { register, handleSubmit } = useForm({
    defaultValues: { q: qParam },
  });

  const { data, isLoading, isError } = useGetProducts(
    { q: qParam, page: pageParam, limit },
    true
  );
  const deleteMut = useDeleteProduct();

  const products = data?.results || [];
  const total = data?.total || 0;
  const perPage = data?.perPage || limit;
  const pageCount = Math.max(1, Math.ceil(total / perPage));

  const onSearch = (vals) => {
    const next = {};
    if (vals.q) next.q = vals.q;
    next.page = 1;
    setSearchParams(next);
  };

  const goPage = (p) => {
    const current = Object.fromEntries([...searchParams]);
    current.page = String(p);
    setSearchParams(current);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteMut.mutateAsync(id);
      toast.success("Product deleted");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  return (
    /* ✅ Gray background + black text */
    <div className="min-h-screen bg-gray-900 text-black">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-black">Products</h1>
          <button
            onClick={() => navigate("/products/new")}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Create Product
          </button>
        </div>

        {/* 🔍 Centered large search bar */}
        <form
          onSubmit={handleSubmit(onSearch)}
          className="mb-10 flex justify-center"
        >
          <div className="relative w-full max-w-3xl">
            <input
              {...register("q")}
              placeholder="Search products..."
              className="w-full px-6 py-3 pr-12 border border-gray-300 rounded-full text-lg
                         bg-white text-black
                         focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />

            {/* Search icon inside input */}
            <button
              type="submit"
              aria-label="Search"
              className="absolute inset-y-0 right-4 flex items-center text-gray-600 hover:text-indigo-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15z"
                />
              </svg>
            </button>
          </div>
        </form>

        {/* Products */}
        {isLoading ? (
          <div className="text-center py-20 text-black">Loading...</div>
        ) : isError ? (
          <div className="text-center py-20 text-red-600">
            Error loading products
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-gray-700">
            No products found
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onDelete={() => handleDelete(p._id)}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                disabled={pageParam <= 1}
                onClick={() => goPage(pageParam - 1)}
                className="px-4 py-1 rounded-full bg-white border border-gray-300
                           disabled:opacity-50 hover:bg-gray-200"
              >
                Prev
              </button>

              <span className="px-4 py-1 rounded-full bg-gray-300 text-black">
                Page {pageParam} / {pageCount}
              </span>

              <button
                disabled={pageParam >= pageCount}
                onClick={() => goPage(pageParam + 1)}
                className="px-4 py-1 rounded-full bg-white border border-gray-300
                           disabled:opacity-50 hover:bg-gray-200"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Products;
