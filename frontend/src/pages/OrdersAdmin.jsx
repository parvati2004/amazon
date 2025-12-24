// src/pages/OrdersAdmin.jsx
import React, { useState } from "react";
import { useGetOrders, useUpdateOrderStatus } from "../features/orders/orderHooks";
import OrderCard from "../components/OrderCard";
import { toast } from "react-toastify";

const OrdersAdmin = () => {
  const { data, isLoading, isError } = useGetOrders(true);
  const updateMut = useUpdateOrderStatus();
  const orders = data?.results || [];

  const handleUpdate = async (id, { orderStatus, paymentStatus }) => {
    try {
      await updateMut.mutateAsync({ id, orderStatus, paymentStatus });
      toast.success("Order updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">All Orders (Admin)</h2>
      {isLoading ? <div>Loading...</div> :
        isError ? <div className="text-red-600">Failed to load orders</div> :
        <div className="space-y-4">
          {orders.map(o => (
            <div key={o._id} className="p-4 border rounded">
              <OrderCard order={o} />
              <div className="mt-3 flex gap-2">
                <select defaultValue={o.orderStatus} onChange={(e) => handleUpdate(o._id, { orderStatus: e.target.value })} className="px-3 py-2 border rounded">
                  <option value="created">created</option>
                  <option value="processing">processing</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
                <select defaultValue={o.paymentStatus} onChange={(e) => handleUpdate(o._id, { paymentStatus: e.target.value })} className="px-3 py-2 border rounded">
                  <option value="pending">pending</option>
                  <option value="paid">paid</option>
                  <option value="failed">failed</option>
                  <option value="refunded">refunded</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      }
    </div>
  );
};

export default OrdersAdmin;
