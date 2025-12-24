// src/pages/Checkout.jsx
import React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useCreateOrder } from "../features/orders/orderHooks";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { showBackendErrors } from "../utils/showBackendErrors";

const Checkout = () => {
  const navigate = useNavigate();
  const createMut = useCreateOrder();

  const { register, control, handleSubmit, reset } = useForm({
    defaultValues: {
      items: [{ product: "", qty: 1 }],
      shippingAddress: {
        name: "",
        line1: "",
        city: "",
        state: "",
        postalCode: "",
        country: "IN",
        phone: ""
      },
      currency: "INR",
      paymentIntentId: ""
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const onSubmit = async (data) => {
    // validate items
    if (!data.items.length) {
      toast.error("Add at least one item");
      return;
    }
    try {
      await createMut.mutateAsync(data);
      toast.success("Order created");
      reset();
      navigate("/orders/my");
    } catch (err) {
      const resp = err?.response?.data;
      if (resp) {
        showBackendErrors(resp);
        return;
      }
      toast.error(err?.message || "Order creation failed");
      console.error(err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Checkout</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className="p-4 border rounded">
          <h3 className="font-medium mb-3">Items</h3>
          {fields.map((fld, idx) => (
            <div key={fld.id} className="grid grid-cols-12 gap-2 items-end mb-3">
              <div className="col-span-7">
                <label className="text-sm block mb-1">Product ID</label>
                <input {...register(`items.${idx}.product`)} placeholder="productId" className="w-full px-3 py-2 border rounded" />
              </div>
              <div className="col-span-3">
                <label className="text-sm block mb-1">Qty</label>
                <input type="number" {...register(`items.${idx}.qty`, { valueAsNumber: true })} min={1} className="w-full px-3 py-2 border rounded" />
              </div>
              <div className="col-span-2">
                <button type="button" onClick={() => remove(idx)} className="px-3 py-2 bg-red-600 text-white rounded">Remove</button>
              </div>
            </div>
          ))}

          <div>
            <button type="button" onClick={() => append({ product: "", qty: 1 })} className="px-3 py-2 bg-gray-100 rounded">Add item</button>
          </div>
        </section>

        <section className="p-4 border rounded">
          <h3 className="font-medium mb-3">Shipping Address</h3>
          <div className="grid grid-cols-2 gap-3">
            <input {...register("shippingAddress.name")} placeholder="Full name" className="px-3 py-2 border rounded" />
            <input {...register("shippingAddress.phone")} placeholder="Phone" className="px-3 py-2 border rounded" />
            <input {...register("shippingAddress.line1")} placeholder="Address line 1" className="px-3 py-2 border rounded col-span-2" />
            <input {...register("shippingAddress.city")} placeholder="City" className="px-3 py-2 border rounded" />
            <input {...register("shippingAddress.state")} placeholder="State" className="px-3 py-2 border rounded" />
            <input {...register("shippingAddress.postalCode")} placeholder="Postal code" className="px-3 py-2 border rounded" />
            <select {...register("shippingAddress.country")} className="px-3 py-2 border rounded">
              <option value="IN">India</option>
              <option value="US">United States</option>
            </select>
          </div>
        </section>

        <div className="flex gap-3 items-center">
          <label className="text-sm">Currency</label>
          <select {...register("currency")} className="px-3 py-2 border rounded">
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={createMut.isLoading}>
            {createMut.isLoading ? "Creating..." : "Place Order"}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 border rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
