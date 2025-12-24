// src/pages/MyOrders.jsx
import React from "react";
import { useGetMyOrders, useCancelOrder } from "../features/orders/orderHooks";
import OrderCard from "../components/OrderCard";
import { toast } from "react-toastify";

const MyOrders = () => {
  const { data, isLoading, isError } = useGetMyOrders(true);
  const cancelMut = useCancelOrder();

  const orders = data?.results || [];

  const handleCancel = async (id) => {
    if (!confirm("Cancel this order?")) return;
    try {
      await cancelMut.mutateAsync(id);
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Cancel failed");
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">My Orders</h2>
      {isLoading ? <div>Loading...</div> :
        isError ? <div className="text-red-600">Failed to load orders</div> :
        orders.length === 0 ? <div>No orders found</div> :
        <div className="space-y-4">
          {orders.map(o => <OrderCard key={o._id} order={o} onCancel={() => handleCancel(o._id)} />)}
        </div>
      }
    </div>
  );
};

export default MyOrders;
