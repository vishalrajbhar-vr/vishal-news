const API_BASE_URL = import.meta.env.VITE_API_URL;
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// SHARED TAXONOMY

import {
  CATEGORIES,
  CATEGORY_SLUG_BY_NAME,
  normalizeCategory as normalizeCategorySlug,
} from "../constants/categories";
import { toShortDescription } from "../utils/newsDisplay";

// HINDI CATEGORY ALIASES

const CATEGORY_HINDI_ALIASES = {
  "कृषि": "agriculture",
  "व्यापार": "business",
  "अपराध": "crime",
  "संस्कृति": "culture",
  "शिक्षा": "education",
  "मनोरंजन": "entertainment",
  "पर्यावरण": "environment",
  "सामान्य": "general",
  "सरकार": "government",
  "स्वास्थ्य": "health",
  "अंतरराष्ट्रीय": "international",
  "रोजगार": "jobs",
  "जीवनशैली": "lifestyle",
  "राष्ट्रीय": "national",
  "अन्य": "other",
  "राजनीति": "politics",
  "विज्ञान": "science",
  "सामाजिक": "social",
  "खेल": "sports",
  "तकनीक": "technology",
  "पर्यटन": "tourism",
  "यातायात": "traffic",
  "मौसम": "weather",

  "अर्थव्यवस्था": "business",
  "यात्रा": "tourism",
};

// HELPERS

const getImageUrl = (image) => {
  if (!image) return "";

  const imageValue = String(image).trim();

  if (!imageValue) return "";

  if (
    imageValue.startsWith("http://") ||
    imageValue.startsWith("https://")
  ) {
    return imageValue;
  }

  if (imageValue.startsWith("/")) {
    return `${BACKEND_URL}${imageValue}`;
  }

  return `${BACKEND_URL}/${imageValue}`;
};

const normalizeValue = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "object") {
    return String(
      value.name ||
        value.title ||
        value.label ||
        value.en ||
        value.hi ||
        ""
    ).replace(/\u00a0/g, " ");
  }

  return String(value).replace(/\u00a0/g, " ");
};

const createSlug = (value) => {
  return normalizeValue(value)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const createUniqueSuffix = (value) => {
  const text = String(value || "");
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }

  return hash.toString(36);
};

const createNewsSlug = (title, id) => {
  const titleSlug = createSlug(title) || "news";

  return `${titleSlug}-${createUniqueSuffix(id)}`;
};

const getRegionLabel = (region) => {
  const value = normalizeValue(region).toUpperCase();

  const regionMap = {
    NORTH: {
      hi: "उत्तरी क्षेत्र",
      en: "North Region",
    },
    SOUTH: {
      hi: "दक्षिणी क्षेत्र",
      en: "South Region",
    },
    EAST: {
      hi: "पूर्वी क्षेत्र",
      en: "East Region",
    },
    WEST: {
      hi: "पश्चिमी क्षेत्र",
      en: "West Region",
    },
  };

  return (
    regionMap[value] || {
      hi: normalizeValue(region),
      en: normalizeValue(region),
    }
  );
};

// CATEGORY LABEL

const getCategoryLabel = (category) => {
  const value = normalizeValue(category);

  const slug = getCategoryId(value);

  const matched = CATEGORIES.find(
    (item) => item.slug === slug,
  );

  if (!matched) {
    return {
      hi: value,
      en: value,
    };
  }

  return {
    hi: matched.hi,
    en: matched.name,
  };
};

// GET CATEGORY ID (URL SLUG)

const getCategoryId = (category) => {
  const value = normalizeValue(category).trim();

  if (!value) {
    return "";
  }

  const slug = normalizeCategorySlug(value);

  if (slug) {
    return slug;
  }

  const hindiAlias =
    CATEGORY_HINDI_ALIASES[value];

  if (hindiAlias) {
    return hindiAlias;
  }

  const byName = CATEGORY_SLUG_BY_NAME[value.toLowerCase()];

  if (byName) {
    return byName;
  }

  // Unknown value — safe slug fallback
  return createSlug(value);
};

const getReadTime = (content) => {
  const text = normalizeValue(content)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .trim();

  if (!text) {
    return 1;
  }

  const words = text.split(/\s+/).length;

  return Math.max(1, Math.ceil(words / 200));
};

const formatDate = (createdAt) => {
  if (!createdAt) {
    return {
      hi: "",
      en: "",
    };
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    const value = normalizeValue(createdAt);

    return {
      hi: value,
      en: value,
    };
  }

  return {
    hi: date.toLocaleDateString("hi-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    en: date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
};

// NORMALIZE BACKEND NEWS

const normalizeNews = (item) => {
  if (!item) {
    return null;
  }

  const title = normalizeValue(item.title);
  const content = normalizeValue(item.content);
  const description = toShortDescription(
    normalizeValue(item.description) || content
  );
  const tags = Array.isArray(item.tags)
    ? item.tags.map((tag) => normalizeValue(tag)).filter(Boolean)
    : [];
  const keywords = Array.isArray(item.keywords)
    ? item.keywords.map((keyword) => normalizeValue(keyword)).filter(Boolean)
    : [];
  const translations = item.translations || {};
  const english = translations.en || {};
  const hindi = translations.hi || {};

  const category = getCategoryLabel(item.category);
  const region = getRegionLabel(item.region);

  const districtValue = normalizeValue(item.district);

  const district = {
    hi: normalizeValue(hindi.city) || districtValue,
    en: normalizeValue(english.city) || districtValue,
  };
  const areaValue =
    normalizeValue(item.area) || normalizeValue(item.location);
  const localizedArea = {
    hi: normalizeValue(hindi.area) || areaValue,
    en: normalizeValue(english.area) || areaValue,
  };

  const createdBy =
    typeof item.createdBy === "object"
      ? item.createdBy
      : null;

  const approvedBy =
    typeof item.approvedBy === "object"
      ? item.approvedBy
      : null;

  const publisherName =
    createdBy?.name ||
    item.publisher ||
    approvedBy?.name ||
    "News Tooth";

  const publisher = {
    hi: publisherName,
    en: publisherName,
  };

  const createdAt =
    item.createdAt ||
    item.updatedAt ||
    new Date().toISOString();

  const date = formatDate(createdAt);

  return {
    // BASIC IDENTIFIERS

    id: item._id || item.id,

    _id: item._id,

    slug:
      item.slug ||
      createNewsSlug(title, item._id || item.id),

    // CONTENT

    title: {
      hi: normalizeValue(hindi.title) || title,
      en: normalizeValue(english.title) || title,
    },

    description: {
      hi: toShortDescription(
        normalizeValue(hindi.description) || description
      ),
      en: toShortDescription(
        normalizeValue(english.description) || description
      ),
    },
    tags,
    keywords,

    content: {
      hi: normalizeValue(hindi.content) || content,
      en: normalizeValue(english.content) || content,
    },

    // CATEGORY

    categoryId: getCategoryId(item.category),

    category,

    // REGION

    regionId: normalizeValue(item.region)
      .toLowerCase()
      .replace(/[-\s]+/g, "_"),

    region,

    // DISTRICT

    districtId: createSlug(districtValue),

    district,

    // LOCATION

    place: {
      ...localizedArea,
    },

    location: localizedArea,

    city: normalizeValue(item.city) ||
      normalizeValue(item.district),

    area: areaValue,

    state: normalizeValue(item.state),

    stateSlug: createSlug(item.state),

    // PUBLISHER / REPORTER

    publisher,

    createdBy: item.createdBy || null,

    approvedBy: item.approvedBy || null,

    // DATE

    date,

    createdAt,

    updatedAt:
      item.updatedAt || createdAt,

    // IMAGE

    image: getImageUrl(item.image),

    // EXTRA DATA

    readTime:
      item.readTime ||
      getReadTime(item.content),

    views: Number.isFinite(Number(item.views))
      ? Math.max(0, Number(item.views))
      : 0,

    status: item.status,

    isBreaking: Boolean(item.isBreaking),

    rejectionReason:
      item.rejectionReason || "",
  };
};

// FETCH PUBLISHED NEWS

const NEWS_CACHE_TTL = 10 * 1000;

let newsCache = {
  data: null,
  at: 0,
  inFlight: null,
};

export const fetchPublishedNews = async () => {
  const now = Date.now();

  if (
    newsCache.data &&
    now - newsCache.at < NEWS_CACHE_TTL
  ) {
    return newsCache.data;
  }

  if (newsCache.inFlight) {
    return newsCache.inFlight;
  }

  newsCache.inFlight = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/news/published`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch published news: ${response.status}`
        );
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.message ||
          "Failed to fetch published news"
        );
      }

      const news = Array.isArray(data.news)
        ? data.news
        : [];

      const normalized = news
        .map(normalizeNews)
        .filter(Boolean);

      newsCache.data = normalized;
      newsCache.at = Date.now();

      return normalized;
    } catch (error) {
      console.error(
        "GET PUBLISHED NEWS ERROR:",
        error
      );

      throw error;
    } finally {
      newsCache.inFlight = null;
    }
  })();

  return newsCache.inFlight;
};

// GET ALL NEWS

export const getAllNews = async () => {
  const news = await fetchPublishedNews();

  return [...news];
};

export const getBreakingNews = async () => {
  const response = await fetch(`${API_BASE_URL}/news/breaking`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch breaking news: ${response.status}`,
    );
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.breakingNews)) {
    throw new Error(data.message || "Failed to fetch breaking news.");
  }

  return data.breakingNews.map(normalizeBreakingNews);
};

const normalizeBreakingNews = (item) => {
  const translations = item.translations || {};
  const title = normalizeValue(item.title);
  const content = normalizeValue(item.content);
  const description = toShortDescription(
    normalizeValue(item.description) || content
  );
  const keywords = Array.isArray(item.keywords)
    ? item.keywords.map((keyword) => normalizeValue(keyword)).filter(Boolean)
    : [];
  const city = normalizeValue(item.city);
  const area = normalizeValue(item.area);

  return {
    ...item,
    id: item._id,
    isBreakingStandalone: true,
    image: getImageUrl(item.image),
    title: {
      hi: normalizeValue(translations.hi?.title) || title,
      en: normalizeValue(translations.en?.title) || title,
    },
    description: {
      hi: toShortDescription(
        normalizeValue(translations.hi?.description) || description
      ),
      en: toShortDescription(
        normalizeValue(translations.en?.description) || description
      ),
    },
    keywords,
    content: {
      hi: normalizeValue(translations.hi?.content) || content,
      en: normalizeValue(translations.en?.content) || content,
    },
    city: {
      hi: normalizeValue(translations.hi?.city) || city,
      en: normalizeValue(translations.en?.city) || city,
    },
    district: {
      hi: normalizeValue(translations.hi?.city) || city,
      en: normalizeValue(translations.en?.city) || city,
    },
    area: {
      hi: normalizeValue(translations.hi?.area) || area,
      en: normalizeValue(translations.en?.area) || area,
    },
    location: {
      hi: normalizeValue(translations.hi?.area) || area,
      en: normalizeValue(translations.en?.area) || area,
    },
    category: getCategoryLabel(item.category),
    categoryId: getCategoryId(item.category),
    region: getRegionLabel(item.region),
  };
};

// FETCH FILTERED + PAGINATED NEWS

export const fetchNewsPage = async ({
  category,
  state,
  search,
  page = 1,
  limit = 20,
} = {}) => {
  try {
    const params = new URLSearchParams();

    const categorySlug = normalizeCategorySlug(category);

    if (categorySlug) {
      params.set("category", categorySlug);
    }

    // STATE
    const stateValue = normalizeValue(state).trim();

    if (stateValue) {
      params.set("state", stateValue);
    }

    // SEARCH
    const searchValue = normalizeValue(search).trim();

    if (searchValue) {
      params.set("search", searchValue);
    }

    // PAGINATION
    params.set("page", String(Math.max(1, Number(page) || 1)));
    params.set("limit", String(Math.max(1, Number(limit) || 20)));

    const response = await fetch(
      `${API_BASE_URL}/news/published?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch news: ${response.status}`
      );
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(
        data.message || "Failed to fetch news"
      );
    }

    const news = Array.isArray(data.news)
      ? data.news.map(normalizeNews).filter(Boolean)
      : [];

    return {
      news,
      count: news.length,
      total: Number(data.total ?? news.length),
      totalPages: Math.max(
        1,
        Number(data.totalPages) || 1,
      ),
      page: Math.max(1, Number(data.page) || 1),
      limit: Math.max(1, Number(data.limit) || 20),
      filters: data.filters || {},
    };
  } catch (error) {
    console.error(
      "GET FILTERED NEWS ERROR:",
      error
    );

    throw error;
  }
};

// GET LATEST NEWS

export const getLatestNews = async (limit = 6) => {
  const news = await fetchPublishedNews();

  return [...news]
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
    .slice(0, limit);
};

// GET SINGLE NEWS

export const getNewsById = async (id) => {
  const news = await fetchPublishedNews();

  const publishedNews =
    news.find(
      (item) =>
        String(item.id) === String(id) ||
        String(item._id) === String(id) ||
        String(item.slug) === String(id)
    ) || null;

  if (publishedNews) {
    return publishedNews;
  }

  const response = await fetch(
    `${API_BASE_URL}/news/breaking/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();

  if (!data.success || !data.breakingNews) {
    return null;
  }

  return normalizeBreakingNews(data.breakingNews);
};

export const submitPublicNews = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/news/submissions`, {
    method: "POST",
    body: formData,
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to submit news right now.");
  }

  return data;
};

export const recordNewsView = async (id) => {
  const response = await fetch(
    `${API_BASE_URL}/news/${encodeURIComponent(id)}/view`,
    { method: "POST" },
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || `Failed to record news view: ${response.status}`,
    );
  }

  const views = Number(data.views);

  if (!Number.isFinite(views) || views < 0) {
    throw new Error("The news view count response was invalid.");
  }

  if (newsCache.data) {
    newsCache.data = newsCache.data.map((item) =>
      String(item.id || item._id) === String(id)
        ? { ...item, views }
        : item
    );
  }

  return views;
};

// GET REGION NEWS

export const getNewsByRegion = async (
  regionId
) => {
  const news = await fetchPublishedNews();

  const normalizedRegion = normalizeValue(
    regionId
  )
    .toLowerCase()
    .replace(/[-\s]+/g, "_");

  return news
    .filter((item) => {
      const itemRegion = normalizeValue(
        item.regionId
      )
        .toLowerCase()
        .replace(/[-\s]+/g, "_");

      return itemRegion === normalizedRegion;
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );
};

// GET DISTRICT NEWS

export const getNewsByDistrict = async (
  districtId
) => {
  const news = await fetchPublishedNews();

  const normalizedDistrict = normalizeValue(
    districtId
  )
    .toLowerCase()
    .replace(/[-\s]+/g, "-");

  return news
    .filter((item) => {
      const itemDistrict = normalizeValue(
        item.districtId
      )
        .toLowerCase()
        .replace(/\s+/g, "-");

      return (
        itemDistrict === normalizedDistrict
      );
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );
};

// GET RELATED NEWS

export const getRelatedNews = async (
  newsId,
  regionId,
  limit = 3
) => {
  const news = await fetchPublishedNews();

  const normalizedRegion = normalizeValue(
    regionId
  )
    .toLowerCase()
    .replace(/[-\s]+/g, "_");

  return news
    .filter((item) => {
      const itemRegion = normalizeValue(
        item.regionId
      )
        .toLowerCase()
        .replace(/[-\s]+/g, "_");

      return (
        String(item.id) !== String(newsId) &&
        itemRegion === normalizedRegion
      );
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
    .slice(0, limit);
};

// DEFAULT EXPORT

export default getAllNews;