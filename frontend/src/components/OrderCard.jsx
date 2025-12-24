// src/components/OrderCard.jsx
import React from "react";

const OrderCard = ({ order, onCancel }) => {
  const created = new Date(order.createdAt).toLocaleString();

  return (
    <div className="bg-white p-4 rounded shadow-sm">
      <div className="flex justify-between items-start">
        <div>
          <div className="font-semibold">Order #{order._id}</div>
          <div className="text-sm text-gray-500">Placed: {created}</div>
        </div>
        <div className="text-right">
          <div className="text-indigo-600 font-semibold">₹{order.billingAmount}</div>
          <div className="text-sm text-gray-500">{order.currency}</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          {order.items.map((it) => (
            <div key={it.product} className="flex items-center gap-3 border-b py-2">
              <img src={it.image || ""} alt={it.title} className="w-14 h-14 object-cover rounded" />
              <div>
                <div className="font-medium">{it.title}</div>
                <div className="text-sm text-gray-500">Qty: {it.qty} — ₹{it.priceAtPurchase}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div><strong>Status:</strong> {order.orderStatus}</div>
          <div><strong>Payment:</strong> {order.paymentStatus}</div>
          <div><strong>Payment intent:</strong> {order.paymentIntentId || "-"}</div>

          {onCancel && order.orderStatus !== "shipped" && order.orderStatus !== "delivered" && (
            <button onClick={onCancel} className="mt-2 px-3 py-2 bg-red-600 text-white rounded">Cancel</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderCard;
