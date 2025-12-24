// src/components/ProductCard.jsx
import React from "react";
import { Link } from "react-router-dom";

const ProductCard = ({ product, onDelete }) => {
  const thumb = product.images?.[0]?.url || "";

  return (
    <div className="bg-white rounded-xl shadow p-4 flex flex-col">
      <div className="aspect-w-16 aspect-h-9 rounded-md overflow-hidden mb-3 bg-gray-100">
        {thumb ? <img src={thumb} alt={product.images?.[0]?.alt || product.title} className="object-cover w-full h-full" /> : <div className="flex items-center justify-center h-full text-gray-400">No image</div>}
      </div>

      <div className="flex-1">
        <h3 className="font-medium text-lg">{product.title}</h3>
        <p className="text-sm text-gray-500 truncate mt-1">{product.description}</p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-indigo-600 font-semibold">₹{product.price}</div>
        <div className="flex gap-2">
          <Link to={`/products/${product._id}/edit`} className="px-3 py-1 border rounded hover:bg-gray-50">Edit</Link>
          <button onClick={onDelete} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
