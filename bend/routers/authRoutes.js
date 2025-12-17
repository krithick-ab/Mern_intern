import express from "express";
import { getEntries, loginUser, registerUser, adminLogin, protect, authorize, updateUserRole } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/admin-login", adminLogin);

// Protected routes
router.get("/entries", protect, authorize("admin"), getEntries);
router.put("/users/:id/role", protect, authorize("admin"), updateUserRole);

export default router;