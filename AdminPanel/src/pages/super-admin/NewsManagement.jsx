import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  Newspaper,
  Plus,
  Search,
  Pencil,
  Trash2,
  Send,
  Undo2,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  XCircle,
} from "lucide-react";

import RefreshButton from "./components/RefreshButton";
import { useLanguage } from "../../context/LanguageContext";
import { getLocalizedNewsField } from "../../utils/newsTranslation";
import {
  deleteNews,
  fetchNewsList,
  publishNews,
  rejectNews,
  unpublishNews,
} from "../../services/newsService";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

// STATUS FILTERS

const STATUS_FILTERS = [
  { value: "ALL", label: "All" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING", label: "Pending" },
  { value: "REJECTED", label: "Rejected" },
];

const statusStyle = (status) => {
  if (status === "PUBLISHED") {
    return "bg-brand-50 text-brand-600";
  }

  if (status === "PENDING") {
    return "bg-yellow-50 text-yellow-600";
  }

  if (status === "REJECTED") {
    return "bg-red-50 text-red-600";
  }

  return "bg-surface text-ink-600";
};

const StatusIcon = ({ status, size = 14 }) => {
  if (status === "PUBLISHED") {
    return <CheckCircle2 size={size} />;
  }

  if (status === "PENDING") {
    return <Clock size={size} />;
  }

  if (status === "REJECTED") {
    return <XCircle size={size} />;
  }

  return <FileEdit size={size} />;
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function NewsManagement() {
  const { contentLanguage, t, tEnglish } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const requestedStatus = searchParams.get("status");
  const [status, setStatus] = useState(
    STATUS_FILTERS.some((filter) => filter.value === requestedStatus)
      ? requestedStatus
      : "ALL"
  );
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionId, setActionId] = useState("");
  const headerTableRef = useRef(null);
  const bodyTableRef = useRef(null);
  const horizontalScrollRef = useRef(null);

  const handleTableHorizontalScroll = (event) => {
    const transform = `translateX(-${event.currentTarget.scrollLeft}px)`;

    if (headerTableRef.current) {
      headerTableRef.current.style.transform = transform;
    }

    if (bodyTableRef.current) {
      bodyTableRef.current.style.transform = transform;
    }
  };

  useEffect(() => {
    if (horizontalScrollRef.current) {
      horizontalScrollRef.current.scrollLeft = 0;
    }
  }, [status, search]);

  // LOAD NEWS

  const loadNews = useCallback(async (filterStatus = status) => {
    const result = await fetchNewsList({
      status: filterStatus,
      search,
    });

    if (result.success) {
      const visibleNews =
        filterStatus === "ALL"
          ? result.news.filter(
            (item) =>
              !item.submittedByEmail ||
              item.status === "PUBLISHED"
          )
          : result.news;

      setNews(
        [...visibleNews].sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime()
        )
      );
      setError("");
      return;
    }

    setError(
      englishUiMessage(result.message, "Unable to load news.")
    );
    setNews([]);
  }, [status, search]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await loadNews();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, search.trim() ? 350 : 0);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search]);

  // REFRESH

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  // PUBLISH / UNPUBLISH

  const handlePublish = async (id) => {
    const isPublicSubmission = news.some(
      (item) =>
        item._id === id &&
        item.status === "PENDING" &&
        item.submittedByEmail
    );

    setActionId(id);
    setError("");
    setSuccess("");

    const result = await publishNews(id);

    if (result.success) {
      const message = englishUiMessage(
        result.message,
        "News published successfully."
      );
      setSuccess(message);
      showSuccessToast(message, "News published successfully.");
      if (isPublicSubmission) {
        setStatus("PUBLISHED");
        setSearchParams({ status: "PUBLISHED" }, { replace: true });
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      } else {
        await loadNews();
      }
    } else {
      const message = englishUiMessage(
        result.message,
        "Unable to publish news."
      );
      setError(message);
      showErrorToast(message, "Unable to publish news.");
    }

    setActionId("");
  };

  const handleUnpublish = async (id) => {
    setActionId(id);
    setError("");
    setSuccess("");

    const result = await unpublishNews(id);

    if (result.success) {
      const message = englishUiMessage(
        result.message,
        "News unpublished successfully."
      );
      setSuccess(message);
      showSuccessToast(message, "News unpublished successfully.");
      await loadNews();
    } else {
      const message = englishUiMessage(
        result.message,
        "Unable to unpublish news."
      );
      setError(message);
      showErrorToast(message, "Unable to unpublish news.");
    }

    setActionId("");
  };

  const handleReject = async (id) => {
    if (
      !window.confirm(
        t("Reject this news submission? The sender will be notified by email.")
      )
    ) {
      return;
    }

    const isPublicSubmission = news.some(
      (item) =>
        item._id === id &&
        item.status === "PENDING" &&
        item.submittedByEmail
    );

    setActionId(id);
    setError("");
    setSuccess("");

    const result = await rejectNews(
      id,
      t("This submission was not approved by our editorial team.")
    );

    if (result.success) {
      const message = englishUiMessage(
        result.message,
        "News submission rejected."
      );
      setSuccess(message);
      showSuccessToast(message, "News submission rejected.");
      if (isPublicSubmission) {
        setStatus("REJECTED");
        setSearchParams({ status: "REJECTED" }, { replace: true });
      } else {
        await loadNews();
      }
    } else {
      const message = englishUiMessage(
        result.message,
        "Unable to reject news."
      );
      setError(message);
      showErrorToast(message, "Unable to reject news.");
    }

    setActionId("");
  };

  // DELETE

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = deleteTarget._id;

    setActionId(id);
    setError("");
    setSuccess("");

    const result = await deleteNews(id);

    if (result.success) {
      const message = englishUiMessage(
        result.message,
        "News deleted successfully."
      );
      setSuccess(message);
      showSuccessToast(message, "News deleted successfully.");
      setDeleteTarget(null);
      await loadNews();
    } else {
      const message = englishUiMessage(
        result.message,
        "Unable to delete news."
      );
      setError(message);
      showErrorToast(message, "Unable to delete news.");
    }

    setActionId("");
  };

  // STATS

  const totalCount = news.length;

  const publishedCount = news.filter(
    (item) => item.status === "PUBLISHED"
  ).length;

  const draftCount = news.filter(
    (item) => item.status === "DRAFT"
  ).length;

  // RENDER

  return (
    <div className="mx-auto min-w-0 max-w-7xl">
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
            <Newspaper size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
              {tEnglish("News Management")}
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              {t(
                "Create, edit, publish and delete news directly."
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <RefreshButton
            onClick={handleRefresh}
            refreshing={refreshing}
          />

          <button
            onClick={() =>
              navigate("/admin/news/create")
            }
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900"
          >
            <Plus size={18} />
            {t("Add News")}
          </button>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0"
          />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-600">
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0"
          />
          {success}
        </div>
      )}

      {/* STATS */}

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        {[
          {
            title: tEnglish("Total News"),
            value: totalCount,
            icon: Newspaper,
            style: "bg-brand-50 text-brand-700",
          },
          {
            title: tEnglish("Published"),
            value: publishedCount,
            icon: CheckCircle2,
            style: "bg-brand-50 text-brand-600",
          },
          {
            title: tEnglish("Drafts"),
            value: draftCount,
            icon: FileEdit,
            style: "bg-surface text-ink-600",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-line bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-ink-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-ink-900">
                    {stat.value}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.style}`}
                >
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FILTERS */}

      <div className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* STATUS TABS */}

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => {
                  setSuccess("");
                  setError("");
                  setStatus(filter.value);
                  if (filter.value === "ALL") {
                    setSearchParams({}, { replace: true });
                  } else {
                    setSearchParams(
                      { status: filter.value },
                      { replace: true }
                    );
                  }
                }}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${status === filter.value
                    ? "bg-brand-800 text-white shadow-md shadow-brand-200"
                    : "text-ink-500 hover:bg-brand-50 hover:text-brand-700"
                  }`}
              >
                {tEnglish(filter.label)}
              </button>
            ))}
          </div>

          {/* SEARCH */}

          <div className="relative w-full lg:w-80">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSuccess("");
                setSearch(event.target.value);
              }}
              placeholder={tEnglish("Search news...")}
              className="h-11 w-full rounded-xl border border-line bg-surface-muted pl-11 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-red-500/10"
            />
          </div>
        </div>
      </div>

      {/* LOADING */}

      {loading && news.length === 0 ? (
        <div className="flex min-h-75 items-center justify-center rounded-2xl border border-line bg-white">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-line border-t-red-600" />

            <p className="mt-4 text-sm text-ink-500">
              {t("Loading news...")}
            </p>
          </div>
        </div>
      ) : news.length === 0 ? (
        /* ================= EMPTY ================= */

        <div className="rounded-2xl border border-dashed border-line-strong bg-white px-6 py-16 text-center">
          <Newspaper
            size={44}
            className="mx-auto text-gray-500"
          />

          <h3 className="mt-4 text-lg font-bold text-ink-800">
            {tEnglish("No news found")}
          </h3>

          <p className="mt-2 text-sm text-ink-500">
            {t("Create your first news article to get started.")}
          </p>

          <button
            onClick={() =>
              navigate("/admin/news/create")
            }
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900"
          >
            <Plus size={18} />
            {t("Add News")}
          </button>
        </div>
      ) : (
        /* ================= TABLE ================= */

        <div className="w-full min-w-0 rounded-2xl border border-line bg-white shadow-sm">
          <div className="sticky top-19.25 z-20 bg-white">
            <div className="overflow-x-clip">
              <table
                ref={headerTableRef}
                className="w-325 table-fixed text-left"
              >
                <colgroup>
                  <col style={{ width: 480 }} />
                  <col style={{ width: 170 }} />
                  <col style={{ width: 150 }} />
                  <col style={{ width: 140 }} />
                  <col style={{ width: 180 }} />
                  <col style={{ width: 180 }} />
                </colgroup>
                <thead className="border-b border-line bg-surface-muted">
                  <tr>
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-ink-500">
                      {tEnglish("News")}
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-ink-500">
                      {tEnglish("Location")}
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-ink-500">
                      {tEnglish("Category")}
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-ink-500">
                      {tEnglish("Status")}
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-ink-500">
                      {tEnglish("Created")}
                    </th>

                    <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-ink-500">
                      {tEnglish("Actions")}
                    </th>
                  </tr>
                </thead>
              </table>
            </div>

            <div
              ref={horizontalScrollRef}
              aria-label="Scroll news table horizontally"
              className="w-full touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain scrollbar-slim"
              onScroll={handleTableHorizontalScroll}
              role="region"
              tabIndex={0}
            >
              <div aria-hidden="true" className="h-2 w-325" />
            </div>
          </div>

          <div className="overflow-x-clip">
            <table
              ref={bodyTableRef}
              className="w-325 table-fixed text-left"
            >
              <colgroup>
                <col style={{ width: 480 }} />
                <col style={{ width: 170 }} />
                <col style={{ width: 150 }} />
                <col style={{ width: 140 }} />
                <col style={{ width: 180 }} />
                <col style={{ width: 180 }} />
              </colgroup>
              <tbody className="divide-y divide-gray-100">
                {news.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-red-50/30"
                  >
                    {/* NEWS */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={getLocalizedNewsField(
                              item,
                              "title",
                              contentLanguage
                            )}
                            className="h-12 w-16 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-400">
                            <Newspaper
                              size={18}
                            />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink-800">
                            {getLocalizedNewsField(
                              item,
                              "title",
                              contentLanguage
                            )}
                          </p>

                          <p className="mt-0.5 line-clamp-1 text-xs text-black">
                            {getLocalizedNewsField(
                              item,
                              "description",
                              contentLanguage
                            ) ||
                              t("No description")}
                          </p>

                          {item.submittedByEmail && (
                            <div className="mt-1 text-[11px] text-ink-500">
                              <span>
                                {t("Submitted by")}:{" "}
                                {item.submittedByName || "-"}
                              </span>
                              <a
                                href={`mailto:${item.submittedByEmail}`}
                                className="ml-1 text-brand-700 hover:underline"
                              >
                                {item.submittedByEmail}
                              </a>
                            </div>
                          )}

                          {item.isBreaking && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-brand-800 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                              {t("Breaking")}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* LOCATION */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-ink-600">
                        <MapPin
                          size={15}
                          className="shrink-0 text-ink-400"
                        />

                        <span className="font-semibold">
                          {item.region || "-"}
                        </span>
                      </div>

                      <p className="mt-0.5 text-xs text-ink-400">
                        {item.district || "-"}
                      </p>
                    </td>

                    {/* CATEGORY */}

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-surface px-3 py-1 text-xs font-semibold text-ink-600">
                        {item.category || t("Uncategorised")}
                      </span>
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold ${statusStyle(
                          item.status
                        )}`}
                      >
                        <StatusIcon
                          status={item.status}
                        />

                        {item.status}
                      </span>
                    </td>

                    {/* CREATED */}

                    <td className="px-5 py-4 text-xs text-ink-500">
                      {formatDate(item.createdAt)}
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* EDIT */}

                        <button
                          onClick={() =>
                            navigate(
                              `/admin/news/edit/${item._id}`
                            )
                          }
                          disabled={actionId === item._id}
                          title={t("Edit")}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* PUBLISH / UNPUBLISH */}

                        {item.status === "PUBLISHED" ? (
                          <button
                            onClick={() =>
                              handleUnpublish(item._id)
                            }
                            disabled={
                              actionId === item._id
                            }
                            title={t("Unpublish")}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-50 text-yellow-600 transition hover:bg-yellow-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Undo2 size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              handlePublish(item._id)
                            }
                            disabled={
                              actionId === item._id
                            }
                            title={t(
                              item.status === "PENDING"
                                ? "Approve"
                                : "Publish"
                            )}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Send size={16} />
                          </button>
                        )}

                        {item.status === "PENDING" && (
                          <button
                            onClick={() => handleReject(item._id)}
                            disabled={actionId === item._id}
                            title={t("Reject")}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircle size={16} />
                          </button>
                        )}

                        {/* DELETE */}

                        <button
                          onClick={() =>
                            setDeleteTarget(item)
                          }
                          disabled={actionId === item._id}
                          title={t("Delete")}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}

      {deleteTarget && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Trash2 size={20} />
              </div>

              <h3 className="text-lg font-bold text-ink-900">
                {tEnglish("Delete News?")}
              </h3>
            </div>

            <p className="text-sm leading-6 text-ink-600">
              {t(
                "This news will be permanently deleted. This action cannot be undone."
              )}
            </p>

            <p className="mt-3 truncate rounded-lg bg-surface-muted px-4 py-2 text-sm font-semibold text-ink-800">
              {deleteTarget.title}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() =>
                  setDeleteTarget(null)
                }
                disabled={actionId === deleteTarget._id}
                className="h-11 rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink-600 transition hover:bg-surface-muted disabled:opacity-60"
              >
                {t("Cancel")}
              </button>

              <button
                onClick={handleDelete}
                disabled={actionId === deleteTarget._id}
                className="h-11 rounded-xl bg-brand-800 px-5 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionId === deleteTarget._id
                  ? t("Deleting...")
                  : t("Delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NewsManagement;