// src/components/Layout.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearCredentials } from "../features/auth/authSlice";
import Logo1 from "../assets/logo1.svg";

const Layout = ({ children }) => {
  const auth = useSelector((s) => s.auth);
  const dispatch = useDispatch();

  const logout = () => {
    dispatch(clearCredentials());
  };

  const isAdmin = auth.user?.role === "admin";

  return (
    <div className="min-h-screen flex flex-col">
      {/* NAVBAR (pure black) */}
      <nav className="bg-black text-white shadow p-5  flex justify-between items-center border-b border-gray-600">
        <div className="flex items-center space-x-3">
          <Link to="/" aria-label="Home">
            <img src={Logo1} alt="App logo" className="h-8 w-auto" />
          </Link>
        </div>

        <div className="flex items-center space-x-4 text-sm font-medium">
          <Link to="/" className="text-white hover:text-indigo-300">
            Home
          </Link>

          {!auth.user ? (
            <>
              <Link to="/login" className="text-white hover:text-indigo-300">
                Login
              </Link>
              <Link to="/register" className="text-white hover:text-indigo-300">
                Register
              </Link>
            </>
          ) : (
            <>
              <Link to="/products" className="text-white hover:text-indigo-300">
                Products
              </Link>

              <Link to="/checkout" className="text-white hover:text-indigo-300">
                Checkout
              </Link>

              <Link to="/orders/my" className="text-white hover:text-indigo-300">
                My Orders
              </Link>

              {isAdmin && (
                <Link
                  to="/admin/orders"
                  className="text-white hover:text-indigo-300"
                >
                  Admin Orders
                </Link>
              )}

              <Link to="/profile" className="text-white hover:text-indigo-300">
                Profile
              </Link>

              <button
                onClick={logout}
                className="text-red-400 hover:text-red-300"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      {/* PAGE CONTENT (light black background) */}
      <main className="flex-1 bg-gray-900 text-gray-100 p-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
