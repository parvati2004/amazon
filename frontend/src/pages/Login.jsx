// src/pages/Login.jsx
import React, { useState } from "react";
import { useLogin } from "../features/auth/useAuthHooks";
import { useNavigate } from "react-router-dom";
import { showBackendErrors } from "../utils/showBackendErrors";
import { toast } from "react-toastify";

const Login = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();
  const login = useLogin();

  const onSubmit = async (e) => {
    e.preventDefault();

    try {
      await login.mutateAsync(form);
      toast.success("Login successful");
      navigate("/profile");
    } catch (err) {
      const resp = err?.response?.data;
      if (resp) {
        showBackendErrors(resp);
        return;
      }
      toast.error(err?.message || "Login failed");
      console.error("Login error:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      {/* Card */}
      <div className="w-full max-w-md bg-gray-200 rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-semibold text-black mb-10 text-center">
          Login
        </h2>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {/* Email */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-black">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-black">
              Password
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

      

          {/* Submit */}
          <button
            type="submit"
            disabled={login.isLoading}
            className={`w-full py-3 rounded-lg font-medium transition ${
              login.isLoading
                ? "bg-indigo-300 text-black"
                : "bg-indigo-600 hover:bg-indigo-700 text-black"
            }`}
          >
            {login.isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Register link */}
        <div className="mt-6 text-center text-sm text-black">
          Don&apos;t have an account?{" "}
          <a href="/register" className="text-indigo-600 hover:underline">
            Register
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;
