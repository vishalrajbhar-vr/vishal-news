import SuperAdminNotification from "../models/SuperAdminNotification.js";

const createSuperAdminNotification = async ({
  title,
  message,
  type,
  relatedType = null,
  relatedId = null,
  action = "CREATED",
  contact = null,
}) => {
  try {
    if (!title || !message || !type) {
      return null;
    }

    const notification = await SuperAdminNotification.create({
      title,
      message,
      type,
      relatedType,
      relatedId,
      action,
      isRead: false,

      // CONTACT SNAPSHOT

      contactName: contact?.name || "",
      contactEmail: contact?.email || "",
      contactPhone: contact?.phone || "",
      contactSubject: contact?.subject || "",
    });

    return notification;
  } catch (error) {
    console.error(
      "CREATE SUPER ADMIN NOTIFICATION ERROR:",
      error.message
    );

    return null;
  }
};

export default createSuperAdminNotification;