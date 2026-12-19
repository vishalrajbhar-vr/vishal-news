import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Loader2, Newspaper, Send, X } from "lucide-react";

import { CATEGORIES, STATE_FILTERS } from "../../constants/categories";
import { submitPublicNews } from "../../services/newsService";

const initialForm = {
  name: "",
  email: "",
  title: "",
  slug: "",
  tags: "",
  keywords: "",
  content: "",
  state: "",
  category: "",
  image: null,
};

const copy = {
  en: {
    title: "Submit News",
    description: "Send your story to our editorial team for review.",
    reviewNotice:
      "News must be in Hindi. English-only submissions can be published only after an admin edits them in Hindi.",
    contactDetails: "Your Details",
    name: "Full name",
    email: "Email address",
    newsDetails: "News Details",
    newsTitle: "News title",
    slug: "URL slug",
    slugHint: "Use lowercase letters, numbers, and hyphens.",
    content: "Full news content",
    tags: "Tags",
    tagsHint: "Separate tags with commas.",
    keywords: "Keywords (optional)",
    keywordsHint: "Separate keywords with commas. This field is optional.",
    publishingDetails: "Publishing details",
    state: "State",
    selectState: "Select state",
    category: "Category",
    selectCategory: "Select category",
    image: "News image (optional, max 5 MB)",
    imageTooLarge: "Please choose an image smaller than 5 MB.",
    submit: "Send for review",
    submitting: "Submitting...",
    close: "Close",
    success: "Your news has been sent to the admin for approval.",
    error: "Unable to submit news right now.",
  },
};

function NewsSubmissionModal({ open, onClose }) {
  const labels = copy.en;
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, submitting]);

  if (!open) return null;

  const setField = (field) => (event) => {
    setError("");
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const inputClass =
    "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-100";
  const labelClass = "mb-1.5 block text-xs font-semibold text-ink-700";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== "") {
          payload.append(key, value);
        }
      });

      await submitPublicNews(payload);
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError.message || labels.error);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-70 flex items-end justify-center bg-ink-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-submission-title"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
              <Newspaper size={19} />
            </span>
            <div>
              <h2
                id="news-submission-title"
                className="text-lg font-bold text-ink-950"
              >
                {labels.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">
                {labels.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={labels.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-600 transition hover:bg-surface disabled:opacity-50"
          >
            <X size={17} />
          </button>
        </header>

        {submitted ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <CheckCircle2 size={42} className="text-emerald-600" />
            <p className="mt-4 max-w-md text-sm font-medium leading-relaxed text-ink-700">
              {labels.success}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-ink-500">
              {labels.reviewNotice}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-900"
            >
              {labels.close}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="min-h-0 overflow-y-auto px-5 py-5 sm:px-6"
          >
            <p className="mb-5 rounded-lg border border-accent-100 bg-accent-50 px-3.5 py-2.5 text-xs leading-relaxed text-accent-800">
              {labels.reviewNotice}
            </p>

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <fieldset className="mb-5">
              <legend className="mb-3 text-sm font-bold text-ink-900">
                {labels.contactDetails}
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>{labels.name} *</span>
                  <input
                    required
                    autoFocus
                    maxLength={100}
                    value={form.name}
                    onChange={setField("name")}
                    className={inputClass}
                    autoComplete="name"
                  />
                </label>
                <label>
                  <span className={labelClass}>{labels.email} *</span>
                  <input
                    required
                    type="email"
                    maxLength={254}
                    value={form.email}
                    onChange={setField("email")}
                    className={inputClass}
                    autoComplete="email"
                  />
                </label>
              </div>
            </fieldset>

            <fieldset className="mb-5">
              <legend className="mb-3 text-sm font-bold text-ink-900">
                {labels.newsDetails}
              </legend>
              <div className="grid gap-4">
                <label>
                  <span className={labelClass}>{labels.newsTitle} *</span>
                  <input
                    required
                    maxLength={200}
                    value={form.title}
                    onChange={setField("title")}
                    className={inputClass}
                  />
                </label>
                <label>
                  <span className={labelClass}>{labels.slug} *</span>
                  <input
                    required
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    maxLength={180}
                    value={form.slug}
                    onChange={setField("slug")}
                    className={inputClass}
                    aria-describedby="news-slug-hint"
                  />
                  <span id="news-slug-hint" className="mt-1.5 block text-xs text-ink-500">
                    {labels.slugHint}
                  </span>
                </label>
                <label>
                  <span className={labelClass}>{labels.content} *</span>
                  <textarea
                    required
                    rows={5}
                    maxLength={10000}
                    value={form.content}
                    onChange={setField("content")}
                    className={`${inputClass} resize-y leading-relaxed`}
                  />
                </label>
                <label>
                  <span className={labelClass}>{labels.tags}</span>
                  <input
                    maxLength={1000}
                    value={form.tags}
                    onChange={setField("tags")}
                    className={inputClass}
                    aria-describedby="news-tags-hint"
                  />
                  <span id="news-tags-hint" className="mt-1.5 block text-xs text-ink-500">
                    {labels.tagsHint}
                  </span>
                </label>
                <label>
                  <span className={labelClass}>{labels.keywords}</span>
                  <input
                    maxLength={1000}
                    value={form.keywords}
                    onChange={setField("keywords")}
                    className={inputClass}
                    aria-describedby="news-keywords-hint"
                  />
                  <span id="news-keywords-hint" className="mt-1.5 block text-xs text-ink-500">
                    {labels.keywordsHint}
                  </span>
                </label>
              </div>
            </fieldset>

            <fieldset className="mb-5">
              <legend className="mb-3 text-sm font-bold text-ink-900">
                {labels.publishingDetails}
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>{labels.state} *</span>
                  <select
                    required
                    value={form.state}
                    onChange={setField("state")}
                    className={inputClass}
                  >
                    <option value="">{labels.selectState}</option>
                    {STATE_FILTERS.map((state) => (
                      <option key={state.name} value={state.name}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className={labelClass}>{labels.category} *</span>
                  <select
                    required
                    value={form.category}
                    onChange={setField("category")}
                    className={inputClass}
                  >
                    <option value="">{labels.selectCategory}</option>
                    {CATEGORIES.map((category) => (
                      <option key={category.slug} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="sm:col-span-2">
                  <span className={labelClass}>{labels.image}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      const image = event.target.files?.[0] || null;

                      if (image && image.size > 5 * 1024 * 1024) {
                        event.target.value = "";
                        setError(labels.imageTooLarge);
                        return;
                      }

                      setError("");
                      setForm((current) => ({ ...current, image }));
                    }}
                    className="w-full text-sm text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-surface file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink-700"
                  />
                </label>
              </div>
            </fieldset>

            <div className="flex justify-end border-t border-line pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent-600 px-5 text-sm font-bold text-white transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                {submitting ? labels.submitting : labels.submit}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>,
    document.body
  );
}

export default NewsSubmissionModal;
