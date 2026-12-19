import SuperAdminNotification from "../models/SuperAdminNotification.js";
import Contact from "../models/Contact.js";

// GET SUPER ADMIN NOTIFICATIONS

export const getSuperAdminNotifications = async (req, res) => {
  try {
    const notifications =
      await SuperAdminNotification.find()
        .sort({ createdAt: -1 })
        .lean();

    const contactIds = notifications
      .filter(
        (notification) =>
          notification.relatedType === "Contact" &&
          notification.relatedId
      )
      .map((notification) => notification.relatedId);

    const contacts = contactIds.length
      ? await Contact.find({
          _id: { $in: contactIds },
        })
          .select("_id message")
          .lean()
      : [];

    const contactMessages = new Map(
      contacts.map((contact) => [
        String(contact._id),
        contact.message,
      ])
    );

    const notificationsWithContactMessages =
      notifications.map((notification) => {
        if (
          notification.relatedType !== "Contact" ||
          !notification.relatedId
        ) {
          return notification;
        }

        const contactMessage = contactMessages.get(
          String(notification.relatedId)
        );

        return contactMessage
          ? { ...notification, message: contactMessage }
          : notification;
      });

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications: notificationsWithContactMessages,
    });
  } catch (error) {
    console.error(
      "GET SUPER ADMIN NOTIFICATIONS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
      error: error.message,
    });
  }
};

// GET NOTIFICATION COUNTS

export const getSuperAdminNotificationStats = async (
  req,
  res
) => {
  try {
    // NOTIFICATION COUNTS

    const totalNotifications =
      await SuperAdminNotification.countDocuments();

    const unreadNotifications =
      await SuperAdminNotification.countDocuments({
        isRead: false,
      });

    const readNotifications =
      await SuperAdminNotification.countDocuments({
        isRead: true,
      });

    const unreadContacts =
      await SuperAdminNotification.countDocuments({
        relatedType: "Contact",
        isRead: false,
      });

    // RESPONSE

    return res.status(200).json({
      success: true,

      counts: {
        notifications: totalNotifications,

        unread: unreadNotifications,

        read: readNotifications,

        unreadContacts,
      },
    });
  } catch (error) {
    console.error(
      "SUPER ADMIN NOTIFICATION STATS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notification counts",
      error: error.message,
    });
  }
};

// MARK SINGLE NOTIFICATION AS READ

export const markSuperAdminNotificationAsRead =
  async (req, res) => {
    try {
      const { id } = req.params;

      const notification =
        await SuperAdminNotification.findByIdAndUpdate(
          id,
          {
            $set: {
              isRead: true,
            },
          },
          {
            new: true,
          }
        );

      if (!notification) {
        return res.status(404).json({
          success: false,
          message: "Notification not found",
        });
      }

      if (
        notification.relatedType === "Contact" &&
        notification.relatedId
      ) {
        await Contact.findByIdAndUpdate(notification.relatedId, {
          $set: { isRead: true },
        });
      }

      return res.status(200).json({
        success: true,
        message: "Notification marked as read",
        notification,
      });
    } catch (error) {
      console.error(
        "MARK NOTIFICATION READ ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to mark notification as read",
        error: error.message,
      });
    }
  };

// MARK ALL AS READ

export const markAllSuperAdminNotificationsAsRead =
  async (req, res) => {
    try {
      const result =
        await SuperAdminNotification.updateMany(
          {
            isRead: false,
          },
          {
            $set: {
              isRead: true,
            },
          }
        );

      await Contact.updateMany(
        { isRead: false },
        {
          $set: { isRead: true },
        }
      );

      return res.status(200).json({
        success: true,
        message: "All notifications marked as read",
        modifiedCount: result.modifiedCount,
      });
    } catch (error) {
      console.error(
        "MARK ALL NOTIFICATIONS READ ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to mark all notifications as read",
        error: error.message,
      });
    }
  };

// DELETE NOTIFICATION

export const deleteSuperAdminNotification =
  async (req, res) => {
    try {
      const { id } = req.params;

      const notification =
        await SuperAdminNotification.findByIdAndDelete(
          id
        );

      if (!notification) {
        return res.status(404).json({
          success: false,
          message: "Notification not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Notification deleted successfully",
      });
    } catch (error) {
      console.error(
        "DELETE NOTIFICATION ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Failed to delete notification",
        error: error.message,
      });
    }
  };
