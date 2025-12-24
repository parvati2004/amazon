// src/pages/Register.jsx
import React from "react";
import { useForm } from "react-hook-form";
import { useRegister } from "../features/auth/useAuthHooks";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { showBackendErrors } from "../utils/showBackendErrors";

const Register = () => {
  const navigate = useNavigate();
  const registerMutation = useRegister();

  // roles array (rendered into the select)
  const roles = ["User", "Admin"];

  // react-hook-form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "User",
    },
  });

  const onSubmit = async (data) => {
    try {
      await registerMutation.mutateAsync(data);
      toast.success("Registration successful");
      navigate("/profile");
    } catch (err) {
      const resp = err?.response?.data;
      if (resp) {
        showBackendErrors(resp);
        return;
      }
      toast.error(err?.message || "Registration failed");
      console.error("Register error:", err);
    }
  };

  return (
    <div className="min-h-screen  flex items-center justify-center bg-gray-900">
      {/* Card: soft gray background with black text */}
      <div className="mx-auto  w-full max-w-md p-8 bg-gray-200 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-semibold text-black mb-10 text-center">
          Register
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-black">Name</label>
            <input
              {...register("name", { required: "Name is required" })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none bg-white text-black"
            />
            {errors.name && (
              <span className="text-xs text-red-600">{errors.name.message}</span>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-black">Email</label>
            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: "Invalid email",
                },
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none bg-white text-black"
            />
            {errors.email && (
              <span className="text-xs text-red-600">{errors.email.message}</span>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-black">Password</label>
            <input
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Minimum 6 characters",
                },
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none bg-white text-black"
            />
            {errors.password && (
              <span className="text-xs text-red-600">{errors.password.message}</span>
            )}
          </div>

          {/* Role */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-black">Role</label>
            <select
              {...register("role")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-400 focus:outline-none text-black"
            >
              {roles.map((r) => (
                <option key={r} value={r} className="text-black">
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={registerMutation.isLoading}
            className={`w-full py-3 rounded-lg font-medium transition ${
              registerMutation.isLoading
                ? "bg-indigo-300 text-black"
                : "bg-indigo-600 hover:bg-indigo-700 text-black"
            }`}
          >
            {registerMutation.isLoading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
