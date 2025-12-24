// routes/authRoutes.js
import express from "express";
import { registerUser, authUser } from "../controllers/authController.js";
import { validate } from "../middleware/validate.js";
import { registerValidator, loginValidator } from "../validators/authValidators.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", validate(registerValidator), registerUser);
router.post("/login", validate(loginValidator), authUser);

// example protected route to check token
router.get("/me", protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;
