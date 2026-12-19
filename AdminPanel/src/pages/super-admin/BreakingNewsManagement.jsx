import { useCallback, useEffect, useState } from "react";
import {
  Edit2,
  Loader2,
  Newspaper,
  Search,
  Trash2,
  Zap,
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import NewsForm from "./components/NewsForm";
import {
  createBreakingNews,
  deleteBreakingNews,
  fetchBreakingNews,
  updateBreakingNews,
} from "../../services/newsService";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function BreakingNewsManagement() {
  const { contentLanguage, t, tEnglish } = useLanguage();
  const [headlines, setHeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitMode, setSubmitMode] = useState("DRAFT");
  const [formKey, setFormKey] = useState(0);
  const [editingItem, setEditingItem] = useState(null);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [formError, setFormError] = useState("");

  const loadHeadlines = useCallback(async () => {
    try {
      const result = await fetchBreakingNews();
      if (!result.success) {
        showErrorToast(result.message, "Unable to load breaking news.");
        setHeadlines([]);
        return;
      }

      setHeadlines(result.breakingNews);
    } catch (error) {
      showErrorToast(
        error?.response?.data?.message || error?.message,
        "Unable to load breaking news."
      );
      setHeadlines([]);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const headlinesResult = await fetchBreakingNews();

        if (!headlinesResult.success) {
          showErrorToast(headlinesResult.message, "Unable to load breaking news.");
          setHeadlines([]);
        } else {
          setHeadlines(headlinesResult.breakingNews);
        }
      } catch (error) {
        showErrorToast(
          error?.response?.data?.message || error?.message,
          "Unable to load breaking news."
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCreate = async (formData) => {
    setSubmitting(true);
    setFormError("");
    try {
      const result = await createBreakingNews(formData);
      if (!result.success) {
        const message = englishUiMessage(
          result.message,
          "Unable to create breaking news."
        );
        setFormError(message);
        showErrorToast(message, "Unable to create breaking news.");
        return;
      }

      showSuccessToast(result.message, "Breaking news created successfully.");
      setEditingItem(null);
      setFormKey((key) => key + 1);
      await loadHeadlines();
    } catch (error) {
      const message = englishUiMessage(
        error?.response?.data?.message || error?.message,
        "Unable to create breaking news."
      );
      setFormError(message);
      showErrorToast(message, "Unable to create breaking news.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (formData) => {
    if (!editingItem?._id) return;
    setSubmitting(true);
    setFormError("");
    try {
      const result = await updateBreakingNews(editingItem._id, formData);
      if (!result.success) {
        const message = englishUiMessage(
          result.message,
          "Unable to update breaking news."
        );
        setFormError(message);
        showErrorToast(message, "Unable to update breaking news.");
        return;
      }

      showSuccessToast(result.message, "Breaking news updated successfully.");
      setEditingItem(null);
      await loadHeadlines();
    } catch (error) {
      const message = englishUiMessage(
        error?.response?.data?.message || error?.message,
        "Unable to update breaking news."
      );
      setFormError(message);
      showErrorToast(message, "Unable to update breaking news.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(t("Delete this breaking news?"))) return;
    setDeletingId(item._id);
    try {
      const result = await deleteBreakingNews(item._id);
      if (!result.success) {
        showErrorToast(result.message, "Unable to delete breaking news.");
        return;
      }
      if (editingItem?._id === item._id) setEditingItem(null);
      showSuccessToast(result.message, "Breaking news deleted successfully.");
      await loadHeadlines();
    } catch (error) {
      showErrorToast(
        error?.response?.data?.message || error?.message,
        "Unable to delete breaking news."
      );
    } finally {
      setDeletingId("");
    }
  };

  const filteredHeadlines = headlines.filter((item) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    const translatedTitle =
      item.translations?.[contentLanguage]?.title ||
      item.title ||
      "";
    return (
      String(translatedTitle).toLowerCase().includes(query) ||
      String(item.category || "").toLowerCase().includes(query) ||
      String(item.slug || "").toLowerCase().includes(query) ||
      (Array.isArray(item.tags) &&
        item.tags.some((tag) => String(tag).toLowerCase().includes(query)))
    );
  });

  return (
    <div className="mx-auto min-w-0 max-w-7xl">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
          <Zap size={25} fill="currentColor" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
            {tEnglish("Breaking News Management")}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {t("Create and manage standalone breaking news articles.")}
          </p>
        </div>
      </div>

      {editingItem ? (
        <div>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink-900">
              {tEnglish("Edit Breaking News")}
            </h2>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="h-11 rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink-600"
            >
              {t("Back to List")}
            </button>
          </div>
          <NewsForm
            initialNews={editingItem}
            onSubmit={handleUpdate}
            onClearError={() => setFormError("")}
            onCancel={() => {
              setFormError("");
              setEditingItem(null);
            }}
            submitting={submitting}
            submitMode={submitMode}
            setSubmitMode={setSubmitMode}
            error={formError}
          />
        </div>
      ) : (
        <NewsForm
          key={formKey}
          initialNews={null}
          onSubmit={handleCreate}
          onClearError={() => setFormError("")}
          onCancel={() => setFormError("")}
          submitting={submitting}
          submitMode={submitMode}
          setSubmitMode={setSubmitMode}
          error={formError}
        />
      )}

      <section className="mt-8">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-bold text-ink-900">
            {tEnglish("Breaking News List")}
          </h2>
          <div className="relative w-full sm:w-80">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={tEnglish("Search breaking news...")}
              className="h-11 w-full rounded-xl border border-line bg-surface-muted pl-11 pr-4 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-line bg-white">
            <Loader2 size={24} className="animate-spin text-brand-700" />
          </div>
        ) : filteredHeadlines.length ? (
          <div className="w-full overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
            <table className="w-full min-w-225 text-left">
              <thead className="border-b border-line bg-surface-muted">
                <tr>
                  <th className="px-5 py-4 text-xs font-bold uppercase text-ink-500">
                    {tEnglish("News")}
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase text-ink-500">
                    {tEnglish("State")}
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase text-ink-500">
                    {tEnglish("Category")}
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase text-ink-500">
                    {tEnglish("Status")}
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase text-ink-500">
                    {tEnglish("Created")}
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-bold uppercase text-ink-500">
                    {tEnglish("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredHeadlines.map((item) => (
                  <tr key={item._id} className="hover:bg-red-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            className="h-12 w-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-surface text-ink-400">
                            <Newspaper size={18} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-72 truncate text-sm font-bold text-ink-800">
                            {item.translations?.[contentLanguage]?.title || item.title}
                          </p>
                          <p className="mt-1 max-w-72 truncate text-xs text-black">
                            {item.description || t("No description")}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-ink-600">
                      {item.state || "-"}
                    </td>
                    <td className="px-5 py-4 text-sm text-ink-600">
                      {item.category || "-"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                        {item.status === "DRAFT" ? t("Draft") : t("Published")}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-ink-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitMode(
                              item.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT"
                            );
                            setFormError("");
                            setEditingItem(item);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 hover:bg-brand-50 hover:text-brand-700"
                          aria-label={t("Edit")}
                        >
                          <Edit2 size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item._id}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          aria-label={t("Delete")}
                        >
                          {deletingId === item._id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong bg-white px-6 py-16 text-center">
            <Newspaper size={44} className="mx-auto text-gray-500" />
            <h3 className="mt-4 text-lg font-bold text-ink-800">
              {tEnglish("No breaking news found")}
            </h3>
            <p className="mt-2 text-sm text-ink-500">
              {t("Create your first breaking news article.")}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default BreakingNewsManagement;
