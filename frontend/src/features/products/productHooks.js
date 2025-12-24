// src/features/products/productHooks.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";

/**
 * Build FormData: simple string fields, tags as string, attributes as string,
 * images is FileList or array of File, removePublicIds JSON string.
 */
const buildProductFormData = (payload = {}) => {
  const fd = new FormData();

  const fields = ["title", "description", "price", "category", "stock", "sku", "currency"];
  fields.forEach((k) => {
    if (payload[k] !== undefined && payload[k] !== null) fd.append(k, String(payload[k]));
  });

  if (payload.tags !== undefined) fd.append("tags", typeof payload.tags === "string" ? payload.tags : String(payload.tags));
  if (payload.attributes !== undefined) fd.append("attributes", typeof payload.attributes === "string" ? payload.attributes : String(payload.attributes));

  if (payload.images) {
    const files = Array.from(payload.images || []);
    files.forEach((file) => {
      if (file && file.name) fd.append("images", file, file.name);
    });
  }

  if (payload.removePublicIds) fd.append("removePublicIds", JSON.stringify(payload.removePublicIds));

  return fd;
};

export const useGetProducts = (params = {}, enabled = true) => {
  const { q = "", page = 1, limit = 20, category = "", tag = "" } = params;
  return useQuery({
    queryKey: ["products", { q, page, limit, category, tag }],
    queryFn: async () => {
      const res = await api.get("/api/products", { params: { q, page, limit, category, tag } });
      return res.data;
    },
    enabled,
    keepPreviousData: true,
  });
};

export const useGetProduct = (id, enabled = !!id) =>
  useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const res = await api.get(`/api/products/${id}`);
      return res.data;
    },
    enabled,
  });

export const useCreateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const fd = buildProductFormData(payload);
      // DEV DEBUG: list entries (remove in prod)
      for (const p of fd.entries()) {
        // file entries will show as File objects
        console.log("FormData entry:", p[0], p[1], p[1] && p[1].name ? p[1].name : typeof p[1]);
      }
      const res = await api.post("/api/products", fd);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries(["products"]),
  });
};

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const fd = buildProductFormData(payload);
      for (const p of fd.entries()) {
        console.log("FormData entry:", p[0], p[1], p[1] && p[1].name ? p[1].name : typeof p[1]);
      }
      const res = await api.put(`/api/products/${id}`, fd);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries(["products"]);
      if (variables?.id) qc.invalidateQueries(["product", variables.id]);
    },
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/api/products/${id}`);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries(["products"]),
  });
};
