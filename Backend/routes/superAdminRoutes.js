import express from "express";

import {
  createSuperAdmin,
  loginSuperAdmin,
  getSuperAdminProfile,
  updateSuperAdminProfile,
  changeSuperAdminPassword,
  getSuperAdminDashboardStats,
} from "../controllers/superAdminController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { superAdminUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

const superAdminOnly = [
  authMiddleware,
  roleMiddleware(["super_admin"]),
];

// CREATE SUPER ADMIN
router.post("/create", createSuperAdmin);

// SUPER ADMIN LOGIN
router.post("/login", loginSuperAdmin);

// SUPER ADMIN PROFILE
router.get("/profile", ...superAdminOnly, getSuperAdminProfile);

router.patch("/profile", ...superAdminOnly, superAdminUpload.single("image"), updateSuperAdminProfile);

router.put("/change-password", ...superAdminOnly, changeSuperAdminPassword);

// SUPER ADMIN DASHBOARD STATS
router.get("/dashboard/stats", ...superAdminOnly, getSuperAdminDashboardStats);

export default router;