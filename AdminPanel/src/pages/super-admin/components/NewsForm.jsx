import { useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

import {
  FileText,
  Layers,
  Send,
  Save,
  Info,
} from "lucide-react";


import { useLanguage } from "../../../context/LanguageContext";
import { showErrorToast } from "../../../utils/toast";

// SHARED TAXONOMY

import {
  CATEGORY_NAMES as CATEGORIES,
  STATES,
  matchCategoryValue,
  matchStateValue,
} from "../../../constants/categories";

// EMPTY FORM

const emptyForm = {
  title: "",
  slug: "",
  tags: "",
  keywords: "",
  content: "",
  state: "",
  category: "",
  isBreaking: false,
  status: "DRAFT",
  image: null,
};

// INPUT CLASSES (matches existing admin style)

const inputClass =
  "w-full rounded-xl border border-line-strong bg-surface-muted px-4 py-3 text-sm text-ink-800 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-red-500/10";

const labelClass =
  "mb-2 block text-sm font-bold text-ink-700";

const HINDI_LETTER_PATTERN =
  /[\u0904-\u0939\u0958-\u0961\u0972-\u097f]/u;

const TRANSLATABLE_FIELDS = ["title", "content"];

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["blockquote", "code-block"],
    ["link"],
    ["clean"],
  ],
};

const QUILL_FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "list",
  "align",
  "blockquote",
  "code-block",
  "link",
];

const getPlainText = (html = "") => {
  const raw = String(html || "");

  if (!raw.trim()) return "";

  const withSpacing = raw
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, " ");

  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(withSpacing, "text/html");
    return (doc.body.textContent || "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  return withSpacing
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const normalizeBreakingSpaces = (value = "") =>
  String(value || "").replace(/&nbsp;|\u00a0/gi, " ");

const createInitialForm = (news) => {
  if (!news) return emptyForm;

  return {
    title: normalizeBreakingSpaces(news.title || ""),
    slug: news.slug || "",
    tags: Array.isArray(news.tags) ? news.tags.join(", ") : "",
    keywords: Array.isArray(news.keywords)
      ? news.keywords.join(", ")
      : "",
    content: normalizeBreakingSpaces(news.content || ""),
    state: matchStateValue(news.state),
    category: matchCategoryValue(news.category),
    isBreaking: news.isBreaking === true,
    status: news.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    image: null,
  };
};

// NEWS FORM

function NewsForm({
  initialNews,
  onSubmit,
  onCancel,
  onClearError,
  submitting,
  submitMode,
  error,
}) {
  const { tEnglish } = useLanguage();

  const [form, setForm] = useState(() => createInitialForm(initialNews));
  const [imagePreview, setImagePreview] = useState(
    () => initialNews?.image || ""
  );
  const [localError, setLocalError] = useState("");
  const [translations, setTranslations] = useState(() => {
    const initialTranslations = initialNews?.translations || {};

    if (!initialTranslations.hi) return initialTranslations;

    return {
      ...initialTranslations,
      hi: {
        ...initialTranslations.hi,
        ...(typeof initialTranslations.hi.title === "string"
          ? { title: normalizeBreakingSpaces(initialTranslations.hi.title) }
          : {}),
        ...(typeof initialTranslations.hi.content === "string"
          ? { content: normalizeBreakingSpaces(initialTranslations.hi.content) }
          : {}),
      },
    };
  });

  // HANDLERS

  const handleChange = (field) => (event) => {
    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value;

    setLocalError("");
    onClearError?.();
    if (TRANSLATABLE_FIELDS.includes(field)) {
      setTranslations((previous) => ({
        ...previous,
        hi: {
          ...(previous.hi || {}),
          [field]: String(value).trim(),
        },
      }));

      if (initialNews) return;
    }

    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleContentChange = (value) => {
    const htmlValue = typeof value === "string" ? value : "";

    setLocalError("");
    onClearError?.();

    const hasSeparateEnglishContent =
      Boolean(initialNews?.content) &&
      !HINDI_LETTER_PATTERN.test(getPlainText(initialNews.content));

    setTranslations((previous) => ({
      ...previous,
      hi: {
        ...(previous.hi || {}),
        content:
          hasSeparateEnglishContent && htmlValue === ""
            ? "<p><br></p>"
            : htmlValue,
      },
    }));

    if (hasSeparateEnglishContent) return;

    setForm((previous) => ({
      ...previous,
      content: htmlValue,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setLocalError("");
    onClearError?.();

    setForm((prev) => ({
      ...prev,
      image: file,
    }));

    setImagePreview(
      URL.createObjectURL(file)
    );
  };

  const reportError = (message) => {
    setLocalError(message);
    showErrorToast(message);
  };

  // VALIDATION

  const validate = (status) => {
    if (!form.title.trim()) {
      reportError("News title is required.");
      return false;
    }

    if (
      form.slug.trim() &&
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())
    ) {
      reportError("Slug must use lowercase letters, numbers, and hyphens only.");
      return false;
    }

    if (status === "PUBLISHED") {
      const contentPlainText = getPlainText(
        translations?.hi?.content || form.content
      );
      const required = [
        ["content", "Full news content is required to publish", contentPlainText],
        ["state", "State is required to publish", String(form.state || "").trim()],
        ["category", "Category is required to publish", String(form.category || "").trim()],
        ["slug", "Slug is required to publish", String(form.slug || "").trim()],
      ];

      for (const [, message, value] of required) {
        if (!value) {
          reportError(message);
          return false;
        }
      }
    }

    const articleFields = ["title", "content"];
    for (const field of articleFields) {
      const rawValue = String(
        translations?.hi?.[field] || form[field] || ""
      );
      const value =
        field === "content" ? getPlainText(rawValue) : rawValue.trim();
      const optionalDraftField =
        status === "DRAFT" && field !== "title";

      if (!value && optionalDraftField) continue;

      if (!HINDI_LETTER_PATTERN.test(value)) {
        reportError(
          "The news title and full content must be written in Hindi."
        );
        return false;
      }
    }

    return true;
  };

  // SUBMIT

  const handleSubmit = (event, status) => {
    event.preventDefault();

    if (!validate(status)) return;

    setLocalError("");
    onClearError?.();

    const payload = new FormData();
    const contentToSave = getPlainText(form.content)
      ? normalizeBreakingSpaces(form.content).trim()
      : "";
    const translationsToSave = { ...translations };

    if (!initialNews) {
      translationsToSave.hi = {
        ...(translations.hi || {}),
        title: normalizeBreakingSpaces(form.title).trim(),
        content: contentToSave,
      };
    } else if (translationsToSave.hi?.content !== undefined) {
      translationsToSave.hi = {
        ...translationsToSave.hi,
        content: getPlainText(translationsToSave.hi.content)
          ? normalizeBreakingSpaces(translationsToSave.hi.content).trim()
          : "",
      };
    }

    payload.append("title", form.title.trim());
    payload.append(
      "description",
      getPlainText(contentToSave).slice(0, 1200)
    );
    payload.append("slug", form.slug.trim());
    payload.append(
      "tags",
      JSON.stringify(
        form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      )
    );
    payload.append(
      "keywords",
      JSON.stringify(
        form.keywords
          .split(",")
          .map((keyword) => keyword.trim())
          .filter(Boolean)
      )
    );
    payload.append("content", contentToSave);

    payload.append("state", form.state);

    payload.append("category", form.category);
    payload.append("isBreaking", String(form.isBreaking));
    payload.append("status", status);
    payload.append(
      "translations",
      JSON.stringify(translationsToSave)
    );

    if (form.image) {
      payload.append("image", form.image);
    }

    onSubmit(payload, status);
  };

  // RENDER

  const shownError = localError || error;
  const localizedFieldValue = (field) =>
    translations?.hi?.[field] || form[field];

  return (
    <form
      onSubmit={(event) =>
        handleSubmit(event, submitMode)
      }
    >
      {/* BASIC DETAILS */}

      <div className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <FileText size={19} />
          </div>

          <h2 className="text-lg font-bold text-ink-900">
            {tEnglish("News Details")}
          </h2>
        </div>

        {/* TITLE */}

        <div className="mb-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              {tEnglish("Title")} *
            </label>

            <input
              type="text"
              value={localizedFieldValue("title")}
              onChange={handleChange("title")}
              disabled={submitting}
              placeholder={tEnglish("Enter news title")}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              {tEnglish("Slug")}
            </label>

            <input
              type="text"
              value={form.slug}
              onChange={handleChange("slug")}
              disabled={submitting}
              maxLength={180}
              placeholder="e.g. local-news-update"
              className={inputClass}
            />
            <p className="mt-1.5 text-xs text-ink-500">
              {tEnglish("This slug will be used in the news URL and is required before publishing.")}
            </p>
          </div>
        </div>

        {/* CONTENT */}

        <div className="mb-5">
          <label className={labelClass}>
            {tEnglish("Full News Content")} *
          </label>

          <div
            className={`news-quill-editor ${submitting ? "news-quill-editor--disabled" : ""
              }`}
          >
            <ReactQuill
              theme="snow"
              value={localizedFieldValue("content") || ""}
              onChange={handleContentChange}
              modules={QUILL_MODULES}
              formats={QUILL_FORMATS}
              readOnly={submitting}
              placeholder={tEnglish("Write the complete news")}
            />
          </div>
        </div>

      </div>

      {/* PUBLISHING DETAILS */}

      <div className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Layers size={19} />
          </div>

          <h2 className="text-lg font-bold text-ink-900">
            {tEnglish("Publishing Details")}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* STATE */}

          <div>
            <label className={labelClass}>
              {tEnglish("State")} *
            </label>

            <select
              value={form.state}
              onChange={handleChange("state")}
              disabled={submitting}
              className={inputClass}
            >
              <option value="">
                {tEnglish("Select state")}
              </option>

              {STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          {/* CATEGORY */}

          <div>
            <label className={labelClass}>
              {tEnglish("Category")} *
            </label>

            <select
              value={form.category}
              onChange={handleChange("category")}
              disabled={submitting}
              className={inputClass}
            >
              <option value="">
                {tEnglish("Select category")}
              </option>

              {CATEGORIES.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* IMAGE */}

          <div className="sm:col-span-2">
            <label className={labelClass}>
              {tEnglish("News Image")}
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full cursor-pointer rounded-xl border border-line-strong bg-surface-muted px-4 py-2.5 text-sm text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-accent-600 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:border-navy-600"
            />

            {imagePreview && (
              <img
                src={imagePreview}
                alt="News preview"
                className="mt-4 h-40 w-full rounded-xl object-cover"
              />
            )}
          </div>
        </div>

        {/* SEO TAGS */}

        <div className="mt-5">
          <label className={labelClass}>
            {tEnglish("Tags")}
          </label>
          <input
            type="text"
            value={form.tags}
            onChange={handleChange("tags")}
            disabled={submitting}
            maxLength={1000}
            placeholder="e.g. local news, politics, education"
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-ink-500">
            {tEnglish("Separate tags with commas.")}
          </p>
        </div>

        <div className="mt-5">
          <label className={labelClass}>
            {tEnglish("Keywords (optional)")}
          </label>
          <input
            type="text"
            value={form.keywords}
            onChange={handleChange("keywords")}
            disabled={submitting}
            maxLength={1000}
            placeholder="e.g. local news, education, election results"
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-ink-500">
            {tEnglish("Separate keywords with commas. This field is optional.")}
          </p>
        </div>

        {/* BREAKING */}

        <label className="mt-5 flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={form.isBreaking}
            onChange={handleChange("isBreaking")}
            className="h-5 w-5 rounded border-line-strong text-brand-700 focus:ring-red-500"
          />

          <span className="text-sm font-semibold text-ink-700">
            {tEnglish("Mark as breaking news")}
          </span>
        </label>
      </div>

      {/* SUBMIT */}

      {shownError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-3 flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700"
        >
          <Info size={18} className="mt-0.5 shrink-0" />
          {shownError}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="h-12 rounded-xl border border-line bg-white px-6 text-sm font-bold text-ink-600 transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          {tEnglish("Cancel")}
        </button>

        {/* SAVE AS DRAFT */}

        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            handleSubmit(
              { preventDefault: () => { } },
              "DRAFT"
            )
          }
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-6 text-sm font-bold text-brand-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {tEnglish("Save as Draft")}
        </button>

        {/* PUBLISH NOW */}

        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            handleSubmit(
              { preventDefault: () => { } },
              "PUBLISHED"
            )
          }
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-800 px-6 text-sm font-bold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send size={17} />
          {tEnglish("Publish Now")}
        </button>
      </div>

      {submitting && (
        <p className="mt-4 text-center text-sm font-semibold text-ink-500">
          {tEnglish("Please wait...")}
        </p>
      )}
    </form>
  );
}

export default NewsForm;
