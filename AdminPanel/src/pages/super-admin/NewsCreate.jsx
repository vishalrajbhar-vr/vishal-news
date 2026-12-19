import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { ArrowLeft, Plus } from "lucide-react";

import NewsForm from "./components/NewsForm";
import { useLanguage } from "../../context/LanguageContext";
import {
  createNewsItem,
} from "../../services/newsService";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

function NewsCreate() {
  const { t, tEnglish } = useLanguage();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [submitMode, setSubmitMode] = useState("DRAFT");
  const [error, setError] = useState("");

  // CREATE NEWS

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError("");

    try {
      const result = await createNewsItem(formData);

      if (!result.success) {
        const message = englishUiMessage(
          result.message,
          "Unable to save news. Please try again."
        );
        setError(message);
        showErrorToast(message);
        return;
      }

      showSuccessToast(result.message, "News saved successfully.");
      navigate("/admin/news/manage");
    } catch (err) {
      const message = englishUiMessage(
        err?.response?.data?.message || err?.message,
        "Unable to save news. Please try again."
      );
      setError(message);
      showErrorToast(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
            <Plus size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
              {tEnglish("Create News")}
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              {t(
                "Save as draft or publish immediately."
              )}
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

      {/* FORM */}

      <NewsForm
        initialNews={null}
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
    </div>
  );
}

export default NewsCreate;