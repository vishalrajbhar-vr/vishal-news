import express from "express";
import {
  deleteSuperAdminNotification,
  getSuperAdminNotifications,
  getSuperAdminNotificationStats,
  markAllSuperAdminNotificationsAsRead,
  markSuperAdminNotificationAsRead,
} from "../controllers/SupAdminNotifiController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const Notificationrouter = express.Router();

// SUPER ADMIN NOTIFICATION ROUTES

const superAdminOnly = [
  authMiddleware,
  roleMiddleware(["super_admin"]),
];

// GET COUNTS
Notificationrouter.get(
  "/stats",
  ...superAdminOnly,
  getSuperAdminNotificationStats
);

// READ ALL
Notificationrouter.patch(
  "/read-all",
  ...superAdminOnly,
  markAllSuperAdminNotificationsAsRead
);

// GET ALL
Notificationrouter.get(
  "/",
  ...superAdminOnly,
  getSuperAdminNotifications
);

// READ ONE
Notificationrouter.patch(
  "/:id/read",
  ...superAdminOnly,
  markSuperAdminNotificationAsRead
);

// DELETE
Notificationrouter.delete(
  "/:id",
  ...superAdminOnly,
  deleteSuperAdminNotification
);

export default Notificationrouter;