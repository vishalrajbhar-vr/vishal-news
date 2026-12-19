import express from "express";

import {
  createAd,
  getAllAds,
  getPublishedAd,
  publishAd,
  updateAd,
  deleteAd,
} from "../controllers/addController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { adUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// JWT + super_admin role are required for every

const superAdminOnly = [
  authMiddleware,
  roleMiddleware(["super_admin"]),
];

// PUBLIC ROUTE

router.get("/published", getPublishedAd);

// SUPER ADMIN ROUTES

// Create Ad
router.post("/", ...superAdminOnly, adUpload.single("adImage"), createAd);

// Get All Ads
router.get("/", ...superAdminOnly, getAllAds);

// Update Ad
router.put("/:id", ...superAdminOnly, adUpload.single("adImage"), updateAd);

// Publish Ad
router.put("/:id/publish", ...superAdminOnly, publishAd);

// Delete Ad
router.delete("/:id", ...superAdminOnly, deleteAd);

export default router;
