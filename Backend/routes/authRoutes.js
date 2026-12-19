import express from "express";
import {
  ForgotPassword,
  getSuperAdminData,
  ResetPassword,
  VerifyResetOtp,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const authRouter = express.Router();

// AUTH ROUTES - SUPER ADMIN ONLY

// Super Admin profile (JWT + role protected)
authRouter.get(
  "/super-admin/profile",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  getSuperAdminData,
);

// Password reset (Super Admin only)
authRouter.post("/forgate-password", ForgotPassword);
authRouter.post("/verifyotp", VerifyResetOtp);
authRouter.post("/reset-pass", ResetPassword);

// DISABLED ENDPOINTS

const disabledAuthEndpoint = (name) => (req, res) => {
  return res.status(410).json({
    success: false,
    message: `${name} is disabled. Only Super Admin can access the admin dashboard.`,
  });
};

authRouter.post(
  "/login",
  disabledAuthEndpoint("Auth login")
);

authRouter.post(
  "/signup",
  disabledAuthEndpoint("Auth signup")
);

export default authRouter;
