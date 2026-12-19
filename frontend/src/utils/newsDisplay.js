import { CATEGORIES } from "../constants/categories";
import {
  deduplicateNews,
  getNewsId,
} from "./deduplicateNews";

// NEWS DISPLAY HELPERS

const pickLanguage = (language) =>
  language === "hi" ? "hi" : "en";

// GENERIC TEXT

export const getText = (
  value,
  language,
  fallback = ""
) => {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  if (typeof value === "string") {
    return value.replace(/\u00a0/g, " ").trim() || fallback;
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "object") {
    const lang = pickLanguage(language);

    const directCandidates = [
      value[lang],
      value.en,
      value.hi,
      value.name,
      value.title,
      value.label,
      value.value,
    ];

    for (const candidate of directCandidates) {
      if (
        typeof candidate === "string" &&
        candidate.trim()
      ) {
        return candidate.trim();
      }

      if (typeof candidate === "number") {
        return String(candidate);
      }

      if (
        candidate &&
        typeof candidate === "object"
      ) {
        const nested = getText(
          candidate,
          language,
          ""
        );

        if (nested) {
          return nested;
        }
      }
    }

    for (const candidate of Object.values(
      value
    )) {
      if (
        typeof candidate === "string" &&
        candidate.trim()
      ) {
        return candidate.trim();
      }

      if (typeof candidate === "number") {
        return String(candidate);
      }

      if (
        candidate &&
        typeof candidate === "object"
      ) {
        const nested = getText(
          candidate,
          language,
          ""
        );

        if (nested) {
          return nested;
        }
      }
    }

    return fallback;
  }

  return fallback;
};

// TITLE / DESCRIPTION / CATEGORY

export const getTitle = (
  item,
  language,
  fallback = ""
) =>
  getText(
    item?.title,
    language,
    fallback
  );

export const getDescription = (
  item,
  language,
  fallback = ""
) =>
  getText(
    item?.description ||
    item?.shortDescription ||
    item?.content,
    language,
    fallback
  );

const stripHtmlToText = (value) => {
  const raw = String(value || "").replace(/&nbsp;|\u00a0/gi, " ");

  if (!/<\/?[a-z][\s\S]*>/i.test(raw)) {
    return raw;
  }

  return raw
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
};

export const toShortDescription = (
  description,
  maxLength = 180
) => {
  const text = stripHtmlToText(description)
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) {
    return text;
  }

  const cutoff = text.lastIndexOf(" ", maxLength);
  const excerptLength =
    cutoff > maxLength * 0.75 ? cutoff : maxLength;

  return `${text.slice(0, excerptLength).trimEnd()}…`;
};

export const getCategoryLabel = (
  item,
  language,
  fallback = ""
) =>
  getText(
    item?.category,
    language,
    fallback
  );

export const getCategorySlug = (item) =>
  String(item?.categoryId || "").trim();

export const getPublisher = (
  item,
  language,
  fallback = ""
) =>
  getText(
    item?.publisher,
    language,
    fallback
  );

// LOCATION

const readLocationValue = (
  value,
  language
) => {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "object") {
    const directValues = [
      value.name,
      value.title,
      value.label,
      value.city,
      value.district,
      value.state,
      value.en,
      value.hi,
    ];

    for (const directValue of directValues) {
      if (
        typeof directValue === "string" &&
        directValue.trim()
      ) {
        return directValue.trim();
      }

      if (
        typeof directValue === "number"
      ) {
        return String(directValue);
      }

      if (
        directValue &&
        typeof directValue === "object"
      ) {
        const nested = readLocationValue(
          directValue,
          language
        );

        if (nested) {
          return nested;
        }
      }
    }

    for (const nestedValue of Object.values(
      value
    )) {
      if (
        typeof nestedValue === "string" &&
        nestedValue.trim()
      ) {
        return nestedValue.trim();
      }

      if (
        nestedValue &&
        typeof nestedValue === "object"
      ) {
        const nested = readLocationValue(
          nestedValue,
          language
        );

        if (nested) {
          return nested;
        }
      }
    }
  }

  return "";
};

export const getLocation = (
  item,
  language
) => {
  const candidates = [
    item?.location,
    item?.district,
    item?.city,
    item?.area,
    item?.place,
    item?.region,
    item?.state,
  ];

  const districtText = readLocationValue(
    item?.district,
    language
  );

  const stateText = readLocationValue(
    item?.state,
    language
  );

  if (
    districtText &&
    stateText &&
    districtText !== stateText
  ) {
    return `${districtText}, ${stateText}`;
  }

  for (const candidate of candidates) {
    const text = readLocationValue(
      candidate,
      language
    );

    if (text) {
      return text;
    }
  }

  return "";
};

// DATE

const parseDateValue = (value) => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value;
  }

  if (
    typeof value === "number" ||
    typeof value === "string"
  ) {
    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime())
      ? null
      : parsed;
  }

  if (typeof value === "object") {
    const nested =
      value.createdAt ||
      value.publishedAt ||
      value.date ||
      value.value ||
      value.en ||
      value.hi;

    return parseDateValue(nested);
  }

  return null;
};

export const getDate = (item) => {
  const candidates = [
    item?.createdAt,
    item?.publishedAt,
    item?.updatedAt,
    item?.date,
  ];

  for (const candidate of candidates) {
    const parsed = parseDateValue(candidate);

    if (parsed) {
      return parsed;
    }
  }

  return null;
};

export const formatDate = (
  item,
  language,
  options = {}
) => {
  const date =
    item instanceof Date
      ? item
      : getDate(item);

  if (!date) {
    return "";
  }

  const {
    day = "2-digit",
    month = "short",
    year = "numeric",
  } = options;

  return date.toLocaleDateString(
    language === "hi" ? "hi-IN" : "en-IN",
    { day, month, year }
  );
};

export const formatLongDate = (
  item,
  language
) =>
  formatDate(item, language, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const formatTime = (
  item,
  language
) => {
  const date =
    item instanceof Date
      ? item
      : getDate(item);

  if (!date) {
    return "";
  }

  return date.toLocaleTimeString(
    language === "hi" ? "hi-IN" : "en-IN",
    { hour: "numeric", minute: "2-digit" }
  );
};

export const formatStamp = (
  item,
  language
) => {
  const date =
    item instanceof Date
      ? item
      : getDate(item);

  if (!date) {
    return "";
  }

  const isToday =
    date.toDateString() ===
    new Date().toDateString();

  if (isToday) {
    return formatTime(date, language);
  }

  return formatDate(date, language);
};

// IMAGE / TYPE / PATH

export const getImage = (item) =>
  String(
    item?.image ||
    item?.imageUrl ||
    item?.thumbnail ||
    item?.featuredImage ||
    ""
  ).trim();

export const getType = (item) =>
  item?.type === "video" ? "video" : "image";

export const getId = (item) => getNewsId(item);

export const getStoryKey = (item, index = 0) =>
  `${getId(item) || "story"}-${index}`;

export const getNewsPath = (item) => {
  const newsKey =
    item?.slug || getId(item);

  return `/news/${encodeURIComponent(
    String(newsKey)
  )}`;
};

export const getReadTime = (item) => {
  const value = Number(item?.readTime);

  return Number.isFinite(value) && value > 0
    ? Math.round(value)
    : 0;
};

export const getViewCount = (item) => {
  const value = Number(item?.views);

  return Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
};

export const formatViewCount = (
  value,
  language
) => {
  const count = Number(value);

  if (!Number.isFinite(count) || count < 0) {
    return "0";
  }

  const locale =
    language === "hi" ? "hi-IN" : "en-IN";
  const units = [
    { threshold: 1_000_000, suffix: "m" },
    { threshold: 100_000, suffix: "L" },
    { threshold: 1_000, suffix: "k" },
  ];

  for (const { threshold, suffix } of units) {
    if (count >= threshold) {
      const scaled = count / threshold;
      const maximumFractionDigits = scaled < 10 ? 1 : 0;

      return `${scaled.toLocaleString(locale, {
        maximumFractionDigits,
      })}${suffix}`;
    }
  }

  return Math.floor(count).toLocaleString(locale);
};

// SORT — newest published stories first

export const sortByRecency = (items = []) =>
  [...items].sort((a, b) => {
    const aTime = getDate(a)?.getTime() || 0;
    const bTime = getDate(b)?.getTime() || 0;

    return bTime - aTime;
  });

export const uniqueById = (items = []) =>
  deduplicateNews(items);

// CATEGORY COUNTS — real data se

export const buildCategoryCounts = (
  items = []
) => {
  const counts = new Map();

  for (const item of items) {
    const slug = String(
      item?.categoryId || ""
    ).trim();

    if (!slug) {
      continue;
    }

    counts.set(
      slug,
      (counts.get(slug) || 0) + 1
    );
  }

  return CATEGORIES.map((category) => ({
    ...category,
    count: counts.get(category.slug) || 0,
  })).sort(
    (a, b) => b.count - a.count
  );
};
