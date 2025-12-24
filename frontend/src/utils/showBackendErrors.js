// src/utils/showBackendErrors.js
import { toast } from "react-toastify";

/**
 * Accepts server response body (err.response?.data) and shows toast(s).
 * Handles common shapes:
 *  - { message: "..." }
 *  - { errors: [{ field, message }] }
 *  - { errors: { field: "msg" } } or { errors: { field: ["a","b"] } }
 *  - fallback: show entire response as JSON
 */
export function showBackendErrors(resp) {
  if (!resp) {
    toast.error("Something went wrong");
    return;
  }

  // 1) errors array like [{ field, message }]
  if (Array.isArray(resp.errors) && resp.errors.length) {
    resp.errors.forEach((it) => {
      const msg = it?.message || it?.msg || JSON.stringify(it);
      toast.error(msg);
    });
    return;
  }

  // 2) errors object map: { field: "msg" } or { field: ["m1","m2"] }
  if (resp.errors && typeof resp.errors === "object") {
    Object.values(resp.errors).forEach((val) => {
      if (Array.isArray(val)) {
        val.forEach((m) => toast.error(String(m)));
      } else {
        toast.error(String(val));
      }
    });
    return;
  }

  // 3) single message field
  if (resp.message) {
    toast.error(resp.message);
    return;
  }

  // 4) fallback: stringify entire body
  try {
    toast.error(JSON.stringify(resp));
  } catch {
    toast.error("Registration failed");
  }
}
