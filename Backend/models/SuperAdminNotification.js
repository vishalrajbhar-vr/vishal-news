import mongoose from "mongoose";

const superAdminNotificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      required: true,
      enum: [
        "News",
        "Reporter",
        "Admin",
        "User",
        "Contact",
        "System",
        "Alert",
      ],
    },

    // RELATED DATA TYPE

    relatedType: {
      type: String,
      enum: [
        "News",
        "Reporter",
        "Admin",
        "User",
        "Contact",
        null,
      ],
      default: null,
    },

    // RELATED DOCUMENT ID

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    // ACTION

    action: {
      type: String,
      enum: [
        "CREATED",
        "SUBMITTED",
        "APPROVED",
        "REJECTED",
      ],
      default: "CREATED",
    },

    // CONTACT SNAPSHOT

    contactName: {
      type: String,
      trim: true,
      default: "",
    },

    contactEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    contactPhone: {
      type: String,
      trim: true,
      default: "",
    },

    contactSubject: {
      type: String,
      trim: true,
      default: "",
    },

    // READ / UNREAD

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const SuperAdminNotification =
  mongoose.models.SuperAdminNotification ||
  mongoose.model(
    "SuperAdminNotification",
    superAdminNotificationSchema
  );

export default SuperAdminNotification;