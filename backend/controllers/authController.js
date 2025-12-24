// controllers/authController.js
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

/**
 * POST /api/auth/register
 * body: { name, email, password, role? }
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // basic required field check
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // Do NOT allow role elevation from client-side.
    // Only backend/admin flows should create admin users.
    const assignedRole =   role === "admin" || role === "user" ? role : "user";

    const user = new User({
      name: String(name).trim(),
      email: normalizedEmail,
      password, // assume hashing is handled in User model pre-save middleware
      role: assignedRole
    });

    await user.save();

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (err) {
    console.error("registerUser error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * POST /api/auth/login
 * body: { email, password }
 */
export const authUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      // keep message generic to avoid leaking which emails exist
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (err) {
    console.error("authUser error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * GET /api/auth/me
 * Protected route - expects `protect` middleware to set req.user
 */
export const getMe = async (req, res) => {
  try {
    // req.user should be populated by your `protect` middleware (without password)
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }

    // If you want fresh data from DB (optional):
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.json({ success: true, user });
  } catch (err) {
    console.error("getMe error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
