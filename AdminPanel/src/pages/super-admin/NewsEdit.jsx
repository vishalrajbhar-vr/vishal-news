import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, Pencil } from "lucide-react";

import NewsForm from "./components/NewsForm";
import { useLanguage } from "../../context/LanguageContext";
import {
  fetchNewsById,
  updateNewsItem,
} from "../../services/newsService";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

function NewsEdit() {
  const { t, tEnglish } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();

  const [news, setNews] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitMode, setSubmitMode] = useState("DRAFT");
  const [error, setError] = useState("");

  // LOAD NEWS + REGIONS

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const newsResult = await fetchNewsById(id);

        if (!newsResult.success) {
          const message = englishUiMessage(
            newsResult.message,
            "Unable to load this news article."
          );
          setError(message);
          showErrorToast(message, "Unable to load this news article.");
          return;
        }

        setNews(newsResult.news);
        setSubmitMode(
          newsResult.news?.status === "PUBLISHED"
            ? "PUBLISHED"
            : "DRAFT"
        );
      } catch (err) {
        const message = englishUiMessage(
          err?.response?.data?.message,
          t("Failed to load news")
        );
        setError(message);
        showErrorToast(message);
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // UPDATE NEWS

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError("");

    try {
      const result = await updateNewsItem(id, formData);

      if (!result.success) {
        const message = englishUiMessage(
          result.message,
          "Unable to update news. Please try again."
        );
        setError(message);
        showErrorToast(message);
        return;
      }

      showSuccessToast(result.message, "News updated successfully.");
      setTimeout(() => {
        navigate("/admin/news/manage");
      }, 800);
    } catch (err) {
      const message = englishUiMessage(
        err?.response?.data?.message || err?.message,
        "Unable to update news. Please try again."
      );
      setError(message);
      showErrorToast(message);
    } finally {
      setSubmitting(false);
    }
  };

  // LOADING

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-line border-t-red-600" />

          <p className="mt-4 text-sm text-ink-500">
            {t("Loading news...")}
          </p>
        </div>
      </div>
    );
  }

  // RENDER

  return (
    <div className="mx-auto max-w-5xl">
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
            <Pencil size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
              {tEnglish("Edit News")}
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              {t("Update the news and change its status.")}
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            navigate("/admin/news/manage")
          }
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink-600 transition hover:bg-surface-muted"
        >
          <ArrowLeft size={17} />
          {t("Back to News")}
        </button>
      </div>

      {!news ? (
        /* ================= NOT FOUND ================= */

        <div className="rounded-2xl border border-dashed border-line-strong bg-white px-6 py-16 text-center">
          <h3 className="text-lg font-bold text-ink-800">
            {tEnglish("News not found")}
          </h3>

          <p className="mt-2 text-sm text-ink-500">
            {error || t("This news does not exist.")}
          </p>

          <button
            onClick={() =>
              navigate("/admin/news/manage")
            }
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900"
          >
            <ArrowLeft size={17} />
            {t("Back to News")}
          </button>
        </div>
      ) : (
        <NewsForm
          initialNews={news}
          onSubmit={handleSubmit}
          onClearError={() => setError("")}
          onCancel={() =>
            navigate("/admin/news/manage")
          }
          submitting={submitting}
          submitMode={submitMode}
          setSubmitMode={setSubmitMode}
          error={error}
        />
      )}
    </div>
  );
}

export default NewsEdit;