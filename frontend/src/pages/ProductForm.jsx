// src/pages/ProductForm.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useCreateProduct, useGetProduct, useUpdateProduct } from "../features/products/productHooks";
import { toast } from "react-toastify";
import { showBackendErrors } from "../utils/showBackendErrors";

// helper to convert attributes object -> "k:v, k2:v2"
const attrsObjToString = (obj = {}) => Object.entries(obj).map(([k, v]) => `${k}:${v}`).join(", ");

const ProductForm = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  // react-hook-form for all textual fields (no useState)
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      title: "",
      description: "",
      price: "",
      category: "",
      stock: 0,
      sku: "",
      currency: "INR",
      tags: "", // "red, blue"
      attributes: "", // "ram:8GB, storage:128GB"
    },
  });

  // small useState for file objects & previews (files are non-serializable)
  const [imagesPreview, setImagesPreview] = useState([]); // {url, file?, public_id}
  const [newFiles, setNewFiles] = useState([]);
  const [removePublicIds, setRemovePublicIds] = useState([]);

  const fileRef = useRef(null);

  const { data: productData, isLoading: loadingProduct } = useGetProduct(id, mode === "edit");
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();

  // when editing, populate form fields (use setValue instead of useState)
  useEffect(() => {
    if (productData?.product) {
      const p = productData.product;
      setValue("title", p.title || "");
      setValue("description", p.description || "");
      setValue("price", p.price || "");
      setValue("category", p.category || "");
      setValue("stock", p.stock ?? 0);
      setValue("sku", p.sku || "");
      setValue("currency", p.currency || "INR");
      setValue("tags", Array.isArray(p.tags) ? p.tags.join(", ") : (p.tags || ""));
      setValue("attributes", (p.attributes && typeof p.attributes === "object") ? attrsObjToString(p.attributes) : (p.attributes || ""));
      setImagesPreview((p.images || []).map(img => ({ url: img.url, public_id: img.public_id, alt: img.alt })));
    }
  }, [productData, setValue]);

  const handleFiles = (files) => {
    const arr = Array.from(files || []);
    setNewFiles((s) => s.concat(arr));
    const previews = arr.map((f) => ({ url: URL.createObjectURL(f), file: f }));
    setImagesPreview((s) => s.concat(previews));
  };

  const removePreviewAt = (idx) => {
    const preview = imagesPreview[idx];
    if (preview?.public_id) {
      setRemovePublicIds((s) => s.concat(preview.public_id));
    } else if (preview?.file) {
      setNewFiles((s) => s.filter((f) => f !== preview.file));
      if (preview.url) URL.revokeObjectURL(preview.url);
    }
    setImagesPreview((s) => s.filter((_, i) => i !== idx));
  };

  const onSubmit = async (formValues) => {
    // formValues contains title, description, price, category, stock, sku, currency, tags, attributes
    if (!formValues.title || !formValues.price) {
      toast.error("Title and price are required");
      return;
    }

    try {
      const payload = {
        ...formValues,
        images: newFiles,
        removePublicIds: removePublicIds.length ? removePublicIds : undefined,
      };

      // debug log
      console.log("Submitting product payload:", { ...payload, imagesCount: payload.images?.length });

      if (mode === "create") {
        await createMut.mutateAsync(payload);
        toast.success("Product created");
      } else {
        await updateMut.mutateAsync({ id, ...payload });
        toast.success("Product updated");
      }
      navigate("/products");
    } catch (err) {
      const resp = err?.response?.data;
      if (resp) {
        showBackendErrors(resp);
        return;
      }
      toast.error(err?.message || "Operation failed");
      console.error(err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">{mode === "create" ? "Create Product" : "Edit Product"}</h2>

      {(mode === "edit" && loadingProduct) ? <div>Loading...</div> : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm font-medium">Title</label>
            <input {...register("title", { required: true })} className="w-full px-4 py-2 border rounded" />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Description</label>
            <textarea {...register("description")} className="w-full px-4 py-2 border rounded" rows={4} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium">Price</label>
              <input type="number" {...register("price", { required: true })} className="w-full px-4 py-2 border rounded" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">Stock</label>
              <input type="number" {...register("stock")} className="w-full px-4 py-2 border rounded" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium">SKU</label>
              <input {...register("sku")} className="w-full px-4 py-2 border rounded" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">Category</label>
              <input {...register("category")} className="w-full px-4 py-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Tags (comma separated)</label>
            <input {...register("tags")} className="w-full px-4 py-2 border rounded" placeholder="e.g. red, summer" />
            <div className="text-xs text-gray-500 mt-1">Enter tags separated by commas</div>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Attributes (key:value, comma separated)</label>
            <textarea {...register("attributes")} className="w-full px-4 py-2 border rounded" rows={3} />
            <div className="text-xs text-gray-500 mt-1">Example: <code>ram:8GB, storage:128GB, color:black</code></div>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Images (max 6)</label>
            <input ref={fileRef} type="file" multiple accept="image/*" onChange={(e) => handleFiles(e.target.files)} className="block" />
            <div className="mt-3 grid grid-cols-3 gap-3">
              {imagesPreview.map((p, idx) => (
                <div key={idx} className="relative border rounded overflow-hidden">
                  <img src={p.url} alt={p.alt || "preview"} className="object-cover w-full h-28" />
                  <button type="button" onClick={() => removePreviewAt(idx)} className="absolute top-1 right-1 bg-red-600 text-white rounded px-2 py-1 text-xs">Remove</button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">
              {mode === "create" ? (createMut.isLoading ? "Creating..." : "Create") : (updateMut.isLoading ? "Updating..." : "Update")}
            </button>
            <button type="button" onClick={() => navigate("/products")} className="px-4 py-2 border rounded">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProductForm;
