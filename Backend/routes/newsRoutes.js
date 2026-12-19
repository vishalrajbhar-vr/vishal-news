import express from "express";

import {
  submitPublicNews,
  createNews,
  getNewsById,
  updateMyNews,
  deleteMyNews,
  getPendingNews,
  approveNews,
  rejectNews,
  unpublishNews,
  getAllNews,
  getPublishedNews,
  getPublishedNewsById,
  getRegionsAndDistricts,
  recordNewsView,
  totalNews,
} from "../controllers/newsController.js";
import {
  createBreakingNews,
  deleteBreakingNews,
  getBreakingNews,
  getBreakingNewsById,
  updateBreakingNews,
} from "../controllers/breakingNewsController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { newsUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// SUPER ADMIN NEWS MANAGEMENT

// PUBLIC NEWS ROUTES

router.post(
  "/submissions",
  newsUpload.single("image"),
  submitPublicNews,
);

router.get("/breaking", getBreakingNews);
router.get("/breaking/:id", getBreakingNewsById);

// Get Published News
router.get("/published", getPublishedNews);
router.get("/published/:id", getPublishedNewsById);

// Total News
router.get("/get_total_news", totalNews);

// Regions + Districts (public, used by news forms)
router.get("/regions", getRegionsAndDistricts);

router.post("/:id/view", recordNewsView);

// SUPER ADMIN NEWS ROUTES

router.post(
  "/breaking",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  newsUpload.single("image"),
  createBreakingNews,
);

router.put(
  "/breaking/:id",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  newsUpload.single("image"),
  updateBreakingNews,
);

router.delete(
  "/breaking/:id",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  deleteBreakingNews,
);

// Create News (DRAFT or PUBLISHED directly)
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  newsUpload.single("image"),
  createNews,
);

// Get All News
router.get(
  "/all",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  getAllNews,
);

// Get Pending News (legacy counts only)
router.get(
  "/pending",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  getPendingNews,
);

// Get Single News (edit form)
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  getNewsById,
);

// Edit / Update News
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  newsUpload.single("image"),
  updateMyNews,
);

// Delete News
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  deleteMyNews,
);

// Publish News (no regional admin approval)
router.put(
  "/:id/publish",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  approveNews,
);

router.put(
  "/:id/reject",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  rejectNews,
);

// Unpublish News (PUBLISHED -> DRAFT)
router.put(
  "/:id/unpublish",
  authMiddleware,
  roleMiddleware(["super_admin"]),
  unpublishNews,
);

export default router;
