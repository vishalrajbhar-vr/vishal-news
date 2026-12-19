import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  Newspaper,
  Clock3,
  CircleCheck,
  FileEdit,
  Sun,
  CalendarDays,
  ShieldCheck,
  ArrowUpRight,
  Eye,
  X,
  Bell,
  Mail,
  Pencil,
  Trash2,
} from "lucide-react";
import RefreshButton from "./components/RefreshButton";
import { useLanguage } from "../../context/LanguageContext";
import {
  deleteNews,
  fetchNewsList,
} from "../../services/newsService";
import { getLocalizedNewsField } from "../../utils/newsTranslation";
import {
  fetchDashboardStats,
  fetchNotifications,
  markNotificationAsRead,
} from "../../services/superAdminApi";
import { formatDateTime } from "../../utils/dateTime";
import {
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

const EMPTY_STATS = {
  totalNews: 0,
  publishedNews: 0,
  draftNews: 0,
  todayNews: 0,
  weekNews: 0,
  unreadNotifications: 0,
};

function Dashboard() {
  const { language, contentLanguage, t, tEnglish } = useLanguage();
  const navigate = useNavigate();

  // DASHBOARD STATE

  const [dashboardStats, setDashboardStats] =
    useState(EMPTY_STATS);

  const [allNews, setAllNews] = useState([]);

  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [showAllNews, setShowAllNews] = useState(false);

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [actionId, setActionId] = useState("");

  // FETCH DATA

  const fetchStats = useCallback(async () => {
    try {
      const stats = await fetchDashboardStats();

      setDashboardStats({ ...EMPTY_STATS, ...stats });
    } catch (error) {
      console.error("Dashboard stats error:", error);
    }
  }, []);

  const fetchNews = useCallback(async () => {
    const result = await fetchNewsList();

    if (result.success) {
      setAllNews(result.news);
    } else {
      console.error("All news error:", result.message);
    }
  }, []);

  const fetchRecentNotifications = useCallback(async () => {
    try {
      const list = await fetchNotifications();

      setNotifications(list.slice(0, 5));
    } catch (error) {
      console.error("Notifications error:", error);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitialDashboard = async () => {
      await Promise.all([
        fetchStats(),
        fetchNews(),
        fetchRecentNotifications(),
      ]);

      if (active) setLoading(false);
    };

    void loadInitialDashboard();

    return () => {
      active = false;
    };
  }, [fetchStats, fetchNews, fetchRecentNotifications]);

  // REFRESH

  const handleRefresh = async () => {
    setRefreshing(true);

    await Promise.all([
      fetchStats(),
      fetchNews(),
      fetchRecentNotifications(),
    ]);

    setRefreshing(false);
  };

  // STATUS HELPERS

  const normalizeStatus = (status) => {
    if (
      status === "PUBLISHED" ||
      status === "VERIFIED" ||
      status === "APPROVED"
    ) {
      return "PUBLISHED";
    }

    if (status === "REJECTED") return "REJECTED";

    if (status === "DRAFT") return "DRAFT";

    return "PENDING";
  };

  const statusLabel = (status) => {
    const normalized = normalizeStatus(status);

    if (normalized === "PUBLISHED") return t("Published");
    if (normalized === "DRAFT") return t("Draft");
    if (normalized === "REJECTED") return t("Rejected");

    return t("Pending");
  };

  const getStatusStyle = (status) => {
    const normalized = normalizeStatus(status);

    if (normalized === "PUBLISHED") {
      return "bg-brand-50 text-brand-700 ring-navy-100";
    }

    if (normalized === "DRAFT") {
      return "bg-surface-muted text-ink-600 ring-gray-100";
    }

    if (normalized === "REJECTED") {
      return "bg-brand-50 text-brand-700 ring-red-100";
    }

    return "bg-yellow-50 text-yellow-700 ring-yellow-100";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // MAIN STATS

  const stats = [
    {
      key: "totalNews",
      filter: "ALL",
      title: tEnglish("Total News"),
      value: dashboardStats.totalNews,
      change: t("Managed by you"),
      icon: Newspaper,
      iconStyle: "bg-brand-50 text-brand-700",
      bg: "bg-brand-800",
    },
    {
      key: "publishedNews",
      filter: "PUBLISHED",
      title: tEnglish("Published News"),
      value: dashboardStats.publishedNews,
      change: t("Live on the website"),
      icon: CircleCheck,
      iconStyle: "bg-brand-50 text-brand-600",
      bg: "bg-brand-600",
    },
    {
      key: "draftNews",
      filter: "DRAFT",
      title: tEnglish("Draft News"),
      value: dashboardStats.draftNews,
      change: t("Not published yet"),
      icon: FileEdit,
      iconStyle: "bg-surface text-ink-600",
      bg: "bg-gray-700",
    },
    {
      key: "todayNews",
      filter: "TODAY",
      title: tEnglish("Today's News"),
      value: dashboardStats.todayNews,
      change: t("Created today"),
      icon: Sun,
      iconStyle: "bg-yellow-50 text-yellow-600",
      bg: "bg-blue-900",
    },
    {
      key: "weekNews",
      filter: "WEEK",
      title: tEnglish("This Week's News"),
      value: dashboardStats.weekNews,
      change: t("Created this week"),
      icon: CalendarDays,
      iconStyle: "bg-brand-50 text-brand-600",
      bg: "bg-navy-700",
    },
  ];

  // RECENT NEWS

  const recentNews = useMemo(
    () => allNews.slice(0, 7),
    [allNews]
  );

  const filteredNews = useMemo(
    () => {
      if (statusFilter === "TODAY" || statusFilter === "WEEK") {
        const now = new Date();
        const startDate = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );

        if (statusFilter === "WEEK") {
          const day = startDate.getDay();
          const daysSinceMonday = day === 0 ? 6 : day - 1;
          startDate.setDate(startDate.getDate() - daysSinceMonday);
        }

        return allNews.filter((news) => {
          const createdAt = new Date(news.createdAt);
          return (
            !Number.isNaN(createdAt.getTime()) &&
            createdAt >= startDate
          );
        });
      }

      return allNews.filter(
        (news) =>
          statusFilter === "ALL" ||
          normalizeStatus(news.status) === statusFilter
      );
    },
    [allNews, statusFilter]
  );

  const openStatusModal = (filter) => {
    setStatusFilter(filter);
    setShowAllNews(true);
  };

  // NOTIFICATIONS

  const visibleUnread = notifications.filter((item) => !item.isRead);
  const unreadCount = Math.max(
    dashboardStats.unreadNotifications ?? 0,
    visibleUnread.length
  );

  const handleNotificationRead = async (id) => {
    try {
      const updated = await markNotificationAsRead(id);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, ...updated } : item
        )
      );
      setDashboardStats((prev) => ({
        ...prev,
        unreadNotifications: Math.max(
          0,
          (prev.unreadNotifications ?? 0) - 1
        ),
      }));
      showSuccessToast("Notification marked as read.");
    } catch (error) {
      console.error("Mark notification read error:", error);
      showErrorToast(error?.response?.data?.message || error?.message, "Unable to mark notification as read.");
    }
  };

  // NEWS ACTIONS

  const getNewsItemId = (news) => news?._id || news?.id || "";

  const handleEditNews = (news) => {
    const id = getNewsItemId(news);

    if (!id) return;

    navigate(`/admin/news/edit/${id}`);
  };

  const handleDeleteNews = async (news) => {
    const id = getNewsItemId(news);

    if (!id) return;

    const confirmed = window.confirm(
      t("Delete this news permanently? This action cannot be undone.")
    );

    if (!confirmed) return;

    setActionId(id);

    const result = await deleteNews(id);

    setActionId("");

    if (result.success) {
      setAllNews((prev) =>
        prev.filter((item) => getNewsItemId(item) !== id)
      );

      showSuccessToast(
        "News deleted successfully.",
        "News deleted successfully."
      );

      await fetchStats();
    } else {
      showErrorToast(
        result.message,
        "Unable to delete news."
      );
    }
  };

  // UI

  return (
    <div className="mx-auto min-w-0 max-w-7xl">
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-800 text-white shadow-lg shadow-brand-100">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
                {tEnglish("Super Admin Dashboard")}
              </h1>

              <p className="text-sm text-ink-500">
                {t("Complete overview of your news management system.")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <RefreshButton
            onClick={handleRefresh}
            refreshing={refreshing}
          />

          <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
            {t("System Active")}
          </div>
        </div>
      </div>

      {/* MAIN STATS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.key}
              onClick={() => openStatusModal(item.filter)}
              aria-label={`${item.title}: ${item.value}. View news list`}
              className={`${item.bg} relative w-full cursor-pointer overflow-hidden rounded-2xl border border-line p-6 text-left text-white shadow-md transition hover:-translate-y-1 hover:border-brand-100 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-white">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-white">
                    {loading
                      ? "..."
                      : item.value.toLocaleString()}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconStyle}`}
                >
                  <Icon size={22} />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-white">
                <span>{item.change}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* CONTENT GRID */}

      <div className="mt-8 grid min-w-0 gap-6 xl:grid-cols-5">
        {/* RECENT NEWS */}

        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-sm xl:col-span-3">
          <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-ink-900">
                {tEnglish("Recent News")}
              </h2>

              <p className="mt-1 text-sm text-ink-500">
                {t("Latest news created by you.")}
              </p>
            </div>

            <button
              onClick={() =>
                allNews.length > 0 && openStatusModal("ALL")
              }
              disabled={allNews.length === 0}
              className="flex shrink-0 items-center gap-1 self-start whitespace-nowrap text-sm font-semibold text-brand-700 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"
            >
              {t("View All")}
              <ArrowUpRight size={16} />
            </button>
          </div>

          {/* Status summary counts */}
          <div className="grid grid-cols-3 gap-2 border-b border-line bg-gray-50/60 p-4">
            <button
              onClick={() => openStatusModal("ALL")}
              className="rounded-xl bg-brand-50 px-3 py-2 text-center transition hover:-translate-y-0.5 hover:shadow-md"
              title={t("View all news")}
            >
              <p className="text-[10px] font-medium text-brand-700">
                {tEnglish("Total")}
              </p>
              <p className="mt-0.5 text-xl font-bold text-red-700">
                {loading
                  ? "..."
                  : dashboardStats.totalNews.toLocaleString()}
              </p>
            </button>

            <button
              onClick={() => openStatusModal("PUBLISHED")}
              className="rounded-xl bg-brand-50 px-3 py-2 text-center transition hover:-translate-y-0.5 hover:shadow-md"
              title={t("View published news")}
            >
              <p className="text-[10px] font-medium text-brand-600">
                {tEnglish("Published")}
              </p>
              <p className="mt-0.5 text-xl font-bold text-brand-700">
                {loading
                  ? "..."
                  : dashboardStats.publishedNews.toLocaleString()}
              </p>
            </button>

            <button
              onClick={() => openStatusModal("DRAFT")}
              className="rounded-xl bg-surface-muted px-3 py-2 text-center transition hover:-translate-y-0.5 hover:shadow-md"
              title={t("View draft news")}
            >
              <p className="text-[10px] font-medium text-ink-600">
                {tEnglish("Draft")}
              </p>
              <p className="mt-0.5 text-xl font-bold text-ink-700">
                {loading
                  ? "..."
                  : dashboardStats.draftNews.toLocaleString()}
              </p>
            </button>
          </div>

          {/* News list */}
          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-10 text-sm text-ink-400">
                <Clock3 size={18} className="animate-spin" />
                {t("Loading news...")}
              </div>
            ) : recentNews.length === 0 ? (
              <div className="p-10 text-center text-sm text-ink-400">
                {t("No news available yet.")}
              </div>
            ) : (
              recentNews.map((news, index) => (
                <div
                  key={news._id || index}
                  className="flex flex-col gap-4 p-5 transition hover:bg-surface-muted sm:flex-row sm:items-center"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Newspaper size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-ink-900">
                      {getLocalizedNewsField(news, "title", contentLanguage)}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
                      <span>
                        {formatDate(news.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getStatusStyle(
                        news.status
                      )}`}
                    >
                      {statusLabel(news.status)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* NOTIFICATIONS */}

        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-sm xl:col-span-2">
          <div className="border-b border-line p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Bell size={20} />
              </div>

              <div className="flex-1">
                <h2 className="font-bold text-ink-900">
                  {tEnglish("Notifications")}
                </h2>

                <p className="text-xs text-ink-500">
                  {t("Latest alerts and contact messages.")}
                </p>
              </div>

              {unreadCount > 0 && (
                <span className="shrink-0 rounded-full bg-brand-800 px-2.5 py-1 text-[10px] font-bold text-white">
                  {unreadCount} {tEnglish("Unread")}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2 p-4">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-sm text-ink-400">
                {t("No notifications yet")}
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification._id}
                  onClick={() =>
                    handleNotificationRead(notification._id)
                  }
                  className={`flex w-full min-w-0 items-start gap-3 rounded-xl border border-line p-3 text-left transition hover:border-brand-100 hover:bg-red-50/30 ${
                    notification.isRead
                      ? "opacity-60"
                      : "bg-white"
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    {notification.type === "Contact" ? (
                      <Mail size={16} />
                    ) : (
                      <Bell size={16} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-xs font-bold text-ink-800">
                      <span className="truncate">
                        {notification.title}
                      </span>

                      {!notification.isRead && (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-800" />
                      )}
                    </p>

                    <p className={`mt-0.5 wrap-break-word text-[11px] text-ink-500 ${
                      notification.type === "Contact"
                        ? "line-clamp-2 whitespace-pre-wrap wrap-break-word"
                        : ""
                    }`}>
                      {notification.message}
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-ink-400">
                      {formatDateTime(
                        notification.createdAt,
                        language
                      )}
                    </p>

                    {notification.type === "Contact" &&
                      notification.contactEmail && (
                        <p className="mt-1 truncate text-[11px] font-semibold text-brand-700">
                          {notification.contactEmail}
                          {notification.contactPhone
                            ? ` • ${notification.contactPhone}`
                            : ""}
                        </p>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>

          <button
            onClick={() => navigate("/admin/notifications")}
            className="w-full border-t border-line py-3 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
          >
            {t("View all notifications")}
          </button>
        </div>
      </div>

      {/* BOTTOM OVERVIEW */}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* QUICK ACTIONS */}
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-ink-900">
              {tEnglish("Quick Actions")}
            </h2>

            <p className="mt-1 text-sm text-ink-500">
              {t("Manage important system activities.")}
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => navigate("/admin/news/create")}
              className="flex items-center gap-3 rounded-xl border border-brand-100 bg-brand-50 p-4 text-left transition hover:bg-red-100"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-800 text-white">
                <Newspaper size={18} />
              </div>

              <div>
                <p className="text-sm font-bold text-ink-900">
                  {t("Add News")}
                </p>

                <p className="text-xs text-ink-500">
                  {t("Create a new article")}
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate("/admin/news/manage")}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted p-4 text-left transition hover:bg-surface"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900 text-white">
                <ShieldCheck size={18} />
              </div>

              <div>
                <p className="text-sm font-bold text-ink-900">
                  {t("Manage News")}
                </p>

                <p className="text-xs text-ink-500">
                  {t("Edit, publish or delete")}
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate("/admin/notifications")}
              className="flex items-center gap-3 rounded-xl border border-brand-100 bg-navy-50/50 p-4 text-left transition hover:bg-brand-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Bell size={18} />
              </div>

              <div>
                <p className="text-sm font-bold text-ink-900">
                  {t("View Notifications")}
                </p>

                <p className="text-xs text-ink-500">
                  {t("Check system activity")}
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate("/admin/profile")}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted p-4 text-left transition hover:bg-surface"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-600 text-white">
                <Eye size={18} />
              </div>

              <div>
                <p className="text-sm font-bold text-ink-900">
                  {t("My Profile")}
                </p>

                <p className="text-xs text-ink-500">
                  {t("Update your details")}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* RECENT NEWS ACTIVITY */}
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-ink-900">
            {tEnglish("Recent Activity")}
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            {t("Your latest news activity.")}
          </p>

          <div className="mt-6 space-y-6">
            {recentNews.length === 0 ? (
              <p className="text-sm text-ink-400">
                {t("No news available yet.")}
              </p>
            ) : (
              recentNews.slice(0, 4).map((news, index) => (
                <div key={news._id || index} className="flex gap-4">
                  <div>
                    <div
                      className={`h-3 w-3 rounded-full ring-4 ${
                        normalizeStatus(news.status) ===
                        "PUBLISHED"
                          ? "bg-brand-600 ring-navy-50"
                          : "bg-brand-500 ring-red-50"
                      }`}
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-ink-800">
                      {getLocalizedNewsField(news, "title", contentLanguage)}
                    </p>

                    <p className="mt-1 text-xs text-ink-500">
                      {normalizeStatus(news.status) === "PUBLISHED"
                        ? t("Published on the website")
                        : t("Saved as draft")}
                    </p>

                    <span className="mt-2 block text-xs text-ink-400">
                      {formatDate(news.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* FOOT NOTE */}

      <div className="mt-8 flex items-center justify-between border-t border-line py-5 text-xs text-ink-400">
        <span>
          {t("News Tooth Management System")}
        </span>

        <div className="flex items-center gap-1">
          <Eye size={14} />
          {t("System monitoring enabled")}
        </div>
      </div>

      {/* VIEW ALL NEWS MODAL */}

      {showAllNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowAllNews(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-line p-5">
              <div>
                <h2 className="text-lg font-bold text-ink-900">
                  {statusFilter === "ALL"
                    ? tEnglish("All News")
                    : statusFilter === "PUBLISHED"
                    ? tEnglish("Published News")
                    : statusFilter === "DRAFT"
                    ? tEnglish("Draft News")
                    : statusFilter === "TODAY"
                    ? tEnglish("Today's News")
                    : tEnglish("This Week's News")}
                </h2>

                <p className="mt-1 text-sm text-ink-500">
                  {t("Showing")} {filteredNews.length}{" "}
                  {t("news")}
                </p>
              </div>

              <button
                onClick={() => setShowAllNews(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 divide-y divide-gray-100 overflow-y-auto">
              {filteredNews.length === 0 ? (
                <div className="p-10 text-center text-sm text-ink-400">
                  {t("No news found for this status.")}
                </div>
              ) : (
                filteredNews.map((news, index) => (
                  <div
                    key={news._id || index}
                    className="flex flex-col gap-3 p-4 transition hover:bg-surface-muted sm:flex-row sm:items-center"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Newspaper size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-ink-900">
                        {getLocalizedNewsField(news, "title", contentLanguage)}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
                        <span>{formatDate(news.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getStatusStyle(
                          news.status
                        )}`}
                      >
                        {statusLabel(news.status)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleEditNews(news)}
                        disabled={actionId === getNewsItemId(news)}
                        title={t("Edit")}
                        aria-label={t("Edit")}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteNews(news)}
                        disabled={actionId === getNewsItemId(news)}
                        title={t("Delete")}
                        aria-label={t("Delete")}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;