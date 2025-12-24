// src/features/orders/orderHooks.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";

/** Create order
 * payload = { items: [{ product, qty }], shippingAddress: {...}, currency?, paymentIntentId? }
 */
export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/orders", payload);
      return res.data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries(["me"]); // maybe refresh user / cart
      qc.invalidateQueries(["orders", "myorders"]);
    },
  });
};

export const useGetMyOrders = (enabled = true) =>
  useQuery({
    queryKey: ["orders", "my"],
    queryFn: async () => {
      const res = await api.get("/api/orders/myorders");
      return res.data;
    },
    enabled,
    keepPreviousData: true,
  });

export const useGetOrders = (enabled = true) =>
  useQuery({
    queryKey: ["orders", "all"],
    queryFn: async () => {
      const res = await api.get("/api/orders");
      return res.data;
    },
    enabled,
    keepPreviousData: true,
  });

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, orderStatus, paymentStatus }) => {
      const res = await api.put(`/api/orders/${id}`, { orderStatus, paymentStatus });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries(["orders", "all"]);
      qc.invalidateQueries(["orders", "my"]);
    },
  });
};

export const useCancelOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await api.put(`/api/orders/${id}/cancel`);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries(["orders", "my"]);
      qc.invalidateQueries(["orders", "all"]);
    },
  });
};
