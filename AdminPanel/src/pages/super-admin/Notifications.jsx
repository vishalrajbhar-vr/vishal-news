import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Newspaper,
  Mail,
  ShieldCheck,
  AlertCircle,
  Trash2,
  Clock,
  CheckCircle2,
  Filter,
  Eye,
  X,
  XCircle,
} from "lucide-react";
import RefreshButton from "./components/RefreshButton";
import { useLanguage } from "../../context/LanguageContext";
import {
  deleteNotification as removeNotification,
  fetchNotificationStats,
  fetchNotifications as loadNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../../services/superAdminApi";
import { rejectNews } from "../../services/newsService";
import { formatDateTime } from "../../utils/dateTime";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

function Notifications() {
  const { language, t, tEnglish } = useLanguage();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedNotification, setSelectedNotification] =
    useState(null);

  const [notifications, setNotifications] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    read: 0,
  });

  const filters = ["All", "News", "Contact", "Admin"];

  const categoryCounts = useMemo(() => {
    const counts = { All: notifications.length };
    filters.forEach((f) => {
      if (f === "All") return;
      counts[f] = notifications.filter(
        (n) => n.type === f
      ).length;
    });
    return counts;
  }, [notifications]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [moderationFeedback, setModerationFeedback] = useState(null);

  // FETCH NOTIFICATIONS

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const list = await loadNotifications();

      setNotifications(list);
    } catch (error) {
      console.error("FETCH NOTIFICATIONS ERROR:", error);
      showErrorToast(error?.response?.data?.message || error?.message, "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  // FETCH STATS

  const fetchStats = async () => {
    try {
      const counts = await fetchNotificationStats();

      setStats({
        total: counts.notifications ?? 0,
        unread: counts.unread ?? 0,
        read: counts.read ?? 0,
      });
    } catch (error) {
      console.error(
        "FETCH NOTIFICATION STATS ERROR:",
        error
      );
      showErrorToast(error?.response?.data?.message || error?.message, "Unable to load notification counts.");
    }
  };

  // INITIAL LOAD

  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, []);

  // REFRESH

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchNotifications(),
      fetchStats(),
    ]);
    setRefreshing(false);
  };

  // FILTERED DATA

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "All") {
      return notifications;
    }

    return notifications.filter(
      (notification) =>
        notification.type === activeFilter
    );
  }, [
    notifications,
    activeFilter,
  ]);

  // ICON

  const getNotificationIcon = (type) => {
    const iconClass = "h-5 w-5";

    switch (type) {
      case "News":
        return (
          <Newspaper className={iconClass} />
        );

      case "Contact":
        return (
          <Mail className={iconClass} />
        );

      case "Admin":
        return (
          <ShieldCheck className={iconClass} />
        );

      case "System":
        return (
          <Bell className={iconClass} />
        );

      case "Alert":
        return (
          <AlertCircle
            className={iconClass}
          />
        );

      default:
        return (
          <Bell className={iconClass} />
        );
    }
  };

  // ICON BACKGROUND

  const getNotificationStyle = (type) => {
    switch (type) {
      case "News":
        return "bg-brand-50 text-brand-700";

      case "Contact":
        return "bg-brand-50 text-brand-600";

      case "Admin":
        return "bg-brand-50 text-brand-700";

      case "System":
        return "bg-surface text-ink-600";

      case "Alert":
        return "bg-red-100 text-red-700";

      default:
        return "bg-surface text-ink-600";
    }
  };

  // MARK SINGLE AS READ

  const markAsRead = async (id) => {
    try {
      setActionLoading(true);

      const updated = await markNotificationAsRead(id);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, ...updated }
            : notification
        )
      );

      setSelectedNotification((prev) =>
        prev && prev._id === id
          ? { ...prev, ...updated }
          : prev
      );

      await fetchStats();
      showSuccessToast("Notification marked as read.");
    } catch (error) {
      console.error("MARK AS READ ERROR:", error);
      showErrorToast(error?.response?.data?.message || error?.message, "Unable to mark notification as read.");
    } finally {
      setActionLoading(false);
    }
  };

  // MARK ALL AS READ

  const markAllAsRead = async () => {
    try {
      setActionLoading(true);

      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setSelectedNotification((prev) =>
        prev
          ? {
              ...prev,
              isRead: true,
            }
          : prev
      );

      await fetchStats();
      showSuccessToast("All notifications marked as read.");
    } catch (error) {
      console.error(
        "MARK ALL AS READ ERROR:",
        error
      );
      showErrorToast(error?.response?.data?.message || error?.message, "Unable to mark notifications as read.");
    } finally {
      setActionLoading(false);
    }
  };

  // DELETE

  const deleteNotification = async (id) => {
    try {
      setActionLoading(true);

      await removeNotification(id);

      setNotifications((prev) =>
        prev.filter(
          (notification) =>
            notification._id !== id
        )
      );

      if (selectedNotification?._id === id) {
        setSelectedNotification(null);
      }

      await fetchStats();
      showSuccessToast("Notification deleted.");
    } catch (error) {
      console.error(
        "DELETE NOTIFICATION ERROR:",
        error
      );
      showErrorToast(error?.response?.data?.message || error?.message, "Unable to delete notification.");
    } finally {
      setActionLoading(false);
    }
  };

  // VIEW

  const viewNotification = (
    notification
  ) => {
    setSelectedNotification(
      notification
    );
  };

  // CLOSE VIEW

  const closeView = () => {
    setSelectedNotification(null);
  };

  const reviewNewsSubmission = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    closeView();
    navigate("/admin/news/manage?status=PENDING");
  };

  const rejectNewsSubmission = async (notification) => {
    if (
      !window.confirm(
        t("Reject this news submission? The sender will be notified by email.")
      )
    ) {
      return;
    }

    const newsId =
      typeof notification.relatedId === "object"
        ? notification.relatedId?._id
        : notification.relatedId;

    if (!newsId) {
      showErrorToast("This news submission is no longer available.");
      setModerationFeedback({
        type: "error",
        message: t("This news submission is no longer available."),
      });
      return;
    }

    setActionLoading(true);
    setModerationFeedback(null);

    try {
      const result = await rejectNews(
        newsId,
        t("This submission was not approved by our editorial team.")
      );

      if (!result.success) {
        const message = englishUiMessage(
          result.message,
          "Unable to reject news submission."
        );
        showErrorToast(message, "Unable to reject news submission.");
        setModerationFeedback({
          type: "error",
          message,
        });
        return;
      }

      setSelectedNotification(null);
      const message = englishUiMessage(
        result.message,
        "News submission rejected."
      );
      showSuccessToast(message, "News submission rejected.");
      setModerationFeedback({
        type: message.includes("could not be sent")
          ? "warning"
          : "success",
        message,
      });
      await Promise.all([fetchNotifications(), fetchStats()]);
    } catch (error) {
      const message = englishUiMessage(
        error?.response?.data?.message || error?.message,
        "Unable to reject news submission."
      );
      showErrorToast(message, "Unable to reject news submission.");
      setModerationFeedback({ type: "error", message });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-6xl">
        {/* PAGE HEADER */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* Notification Icon */}

            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
              <Bell size={26} />

              {stats.unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {stats.unread}
                </span>
              )}
            </div>

            {/* Heading */}

            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
                {tEnglish("Notifications")}
              </h1>

              <p className="mt-1 text-sm text-ink-500">
                {t(
                  "Stay updated with all important activities and system updates."
                )}
              </p>
            </div>
          </div>

          {/* Actions: Refresh + Mark All */}

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">

            <RefreshButton
              onClick={handleRefresh}
              refreshing={refreshing}
            />

            {stats.unread > 0 && (
              <button
                onClick={markAllAsRead}
                disabled={actionLoading}
                className="flex items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CheckCheck size={18} />

                {actionLoading
                  ? t("Processing...")
                  : t("Mark All as Read")}
              </button>
            )}
          </div>
        </div>

        {moderationFeedback && (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
              moderationFeedback.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : moderationFeedback.type === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {moderationFeedback.message}
          </div>
        )}

        {/* STATS */}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {/* TOTAL */}

          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-500">
                  {tEnglish("Total Notifications")}
                </p>

                <h2 className="mt-2 text-3xl font-bold text-ink-900">
                  {stats.total}
                </h2>
              </div>

              <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                <Bell size={22} />
              </div>
            </div>
          </div>

          {/* UNREAD */}

          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-500">
                  {tEnglish("Unread")}
                </p>

                <h2 className="mt-2 text-3xl font-bold text-brand-700">
                  {stats.unread}
                </h2>
              </div>

              <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                <Clock size={22} />
              </div>
            </div>
          </div>

          {/* READ */}

          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-500">
                  {tEnglish("Read")}
                </p>

                <h2 className="mt-2 text-3xl font-bold text-brand-600">
                  {stats.read}
                </h2>
              </div>

              <div className="rounded-xl bg-brand-50 p-3 text-brand-600">
                <CheckCircle2 size={22} />
              </div>
            </div>
          </div>
        </div>

        {/* FILTER */}

        {/* NOTIFICATION LIST */}

        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          {/* LIST HEADER */}

          <div className="border-b border-line px-5 py-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-ink-900">
                  {tEnglish("Recent Notifications")}
                </h2>

                <p className="mt-1 text-xs text-ink-500">
                  {t("Showing")}{" "}
                  {filteredNotifications.length}{" "}
                  {t("notifications")}
                </p>
              </div>

              {/* Current Filter */}

              <span className="w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {tEnglish(activeFilter)}
              </span>
            </div>
          </div>

          {/* LIST */}

          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="flex flex-col items-center px-5 py-20 text-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-red-600" />

                <p className="mt-4 text-sm text-ink-500">
                  {t("Loading notifications...")}
                </p>
              </div>
            ) : (
              <>
                {filteredNotifications.map(
                  (notification) => (
                    <div
                      key={notification._id}
                      className={`group flex flex-col gap-4 p-5 transition sm:flex-row sm:items-center ${
                        !notification.isRead
                          ? "bg-red-50/40"
                          : "bg-white hover:bg-surface-muted"
                      }`}
                    >
                      {/* ICON */}

                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${getNotificationStyle(
                          notification.type
                        )}`}
                      >
                        {getNotificationIcon(
                          notification.type
                        )}
                      </div>

                      {/* CONTENT */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`text-sm ${
                              notification.isRead
                                ? "font-semibold text-ink-700"
                                : "font-bold text-ink-900"
                            }`}
                          >
                            {notification.title}
                          </h3>

                          {/* NEW */}

                          {!notification.isRead && (
                            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white">
                              {t("NEW")}
                            </span>
                          )}
                        </div>

                        <p className={`mt-1 text-sm leading-6 text-ink-500 ${
                          notification.type === "Contact"
                            ? "line-clamp-2 whitespace-pre-wrap wrap-break-word"
                            : ""
                        }`}>
                          {notification.message}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-400">
                          <Clock size={14} />

                          {formatDateTime(
                            notification.createdAt,
                            language
                          )}

                          <span className="text-gray-500">
                            •
                          </span>

                          <span className="font-medium text-brand-700">
                            {notification.type}
                          </span>
                        </div>
                      </div>

                      {/* ACTIONS */}

                      <div className="flex shrink-0 items-center gap-2">
                        {/* READ BUTTON */}

                        {!notification.isRead && (
                          <button
                            onClick={() =>
                              markAsRead(
                                notification._id
                              )
                            }
                            disabled={actionLoading}
                            title={t("Mark as Read")}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition hover:bg-brand-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCheck
                              size={17}
                            />
                          </button>
                        )}

                        {/* VIEW BUTTON */}

                        <button
                          onClick={() =>
                            viewNotification(
                              notification
                            )
                          }
                          title={t("View Notification")}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-600 hover:text-white"
                        >
                          <Eye size={17} />
                        </button>

                        {/* DELETE BUTTON */}

                        <button
                          onClick={() =>
                            deleteNotification(
                              notification._id
                            )
                          }
                          disabled={actionLoading}
                          title={t("Delete Notification")}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-brand-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  )
                )}

                {/* EMPTY STATE */}

                {filteredNotifications.length ===
                  0 && (
                  <div className="flex flex-col items-center px-5 py-20 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-ink-400">
                      <Bell size={28} />
                    </div>

                    <h3 className="mt-4 font-bold text-ink-800">
                      {tEnglish("No Notifications Found")}
                    </h3>

                    <p className="mt-1 text-sm text-ink-500">
                      {t(
                        "There are no notifications in this category."
                      )}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* VIEW NOTIFICATION MODAL */}

      {selectedNotification && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={closeView}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${getNotificationStyle(
                    selectedNotification.type
                  )}`}
                >
                  {getNotificationIcon(
                    selectedNotification.type
                  )}
                </div>

                <div>
                  <h2 className="font-bold text-ink-900">
                    {tEnglish("Notification Details")}
                  </h2>

                  <p className="text-xs text-ink-500">
                    {selectedNotification.type}
                  </p>
                </div>
              </div>

              <button
                onClick={closeView}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-ink-500 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="p-5">
              <div className="rounded-xl bg-surface-muted p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-ink-900">
                    {selectedNotification.title}
                  </h3>

                  {selectedNotification.isRead ? (
                    <span className="flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-600">
                      <CheckCircle2 size={12} />
                      {t("READ")}
                    </span>
                  ) : (
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700">
                      {t("UNREAD")}
                    </span>
                  )}
                </div>

                {selectedNotification.type === "Contact" && (
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-ink-400">
                    {t("Message")}
                  </p>
                )}

                <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-ink-600">
                  {selectedNotification.message}
                </p>

                {/* CONTACT DETAILS */}
                {selectedNotification.type ===
                  "Contact" &&
                  selectedNotification.contactName && (
                    <div className="mt-4 grid gap-2 rounded-xl border border-line bg-white p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("Name")}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-ink-800">
                          {selectedNotification.contactName}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("Subject")}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-ink-800">
                          {selectedNotification.contactSubject ||
                            "-"}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("Email")}
                        </p>

                        {selectedNotification.contactEmail ? (
                          <a
                            href={`mailto:${selectedNotification.contactEmail}`}
                            className="mt-1 block truncate text-sm font-semibold text-brand-700 hover:underline"
                          >
                            {
                              selectedNotification.contactEmail
                            }
                          </a>
                        ) : (
                          <p className="mt-1 text-sm font-semibold text-ink-800">
                            -
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("Phone")}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-ink-800">
                          {selectedNotification.contactPhone ||
                            "-"}
                        </p>
                      </div>
                    </div>
                  )}

                {selectedNotification.type === "News" &&
                  selectedNotification.action === "SUBMITTED" &&
                  selectedNotification.contactName && (
                    <div className="mt-4 grid gap-2 rounded-xl border border-line bg-white p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("Submitted by")}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink-800">
                          {selectedNotification.contactName}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("Email")}
                        </p>
                        <a
                          href={`mailto:${selectedNotification.contactEmail}`}
                          className="mt-1 block truncate text-sm font-semibold text-brand-700 hover:underline"
                        >
                          {selectedNotification.contactEmail}
                        </a>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          {t("News title")}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ink-800">
                          {selectedNotification.contactSubject}
                        </p>
                      </div>
                    </div>
                  )}

                <div className="mt-4 flex items-center gap-2 text-xs text-ink-400">
                  <Clock size={14} />

                  {formatDateTime(
                    selectedNotification.createdAt,
                    language
                  )}

                  <span>•</span>

                  <span className="font-semibold text-brand-700">
                    {selectedNotification.type}
                  </span>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">
              {selectedNotification.type === "News" &&
                selectedNotification.action === "SUBMITTED" && (
                  <>
                    <button
                      onClick={() =>
                        rejectNewsSubmission(selectedNotification)
                      }
                      disabled={actionLoading}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <XCircle size={17} />
                      {t("Reject")}
                    </button>
                    <button
                      onClick={() =>
                        reviewNewsSubmission(selectedNotification)
                      }
                      disabled={actionLoading}
                      className="rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {t("Review in News Management")}
                    </button>
                  </>
                )}

              {!selectedNotification.isRead && (
                <button
                  onClick={() =>
                    markAsRead(
                      selectedNotification._id
                    )
                  }
                  disabled={actionLoading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CheckCheck size={17} />

                  {t("Mark as Read")}
                </button>
              )}

              <button
                onClick={() =>
                  deleteNotification(
                    selectedNotification._id
                  )
                }
                disabled={actionLoading}
                className="flex items-center justify-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={17} />
                {t("Delete")}
              </button>

              <button
                onClick={closeView}
                className="rounded-xl bg-surface px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-gray-200"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Notifications;