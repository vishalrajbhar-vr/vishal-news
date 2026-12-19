export const CATEGORIES = [
  {
    name: "Agriculture",
    slug: "agriculture",
    icon: "🌾",
    hi: "कृषि",
  },
  {
    name: "Auto",
    slug: "auto",
    icon: "🚗",
    hi: "ऑटो",
  },
  {
    name: "Business",
    slug: "business",
    icon: "💼",
    hi: "व्यापार",
  },
  {
    name: "Crime",
    slug: "crime",
    icon: "⚖️",
    hi: "अपराध",
  },
  {
    name: "Culture",
    slug: "culture",
    icon: "🎭",
    hi: "संस्कृति",
  },
  {
    name: "Education",
    slug: "education",
    icon: "🎓",
    hi: "शिक्षा",
  },
  {
    name: "Entertainment",
    slug: "entertainment",
    icon: "🎬",
    hi: "मनोरंजन",
  },
  {
    name: "Environment",
    slug: "environment",
    icon: "🌱",
    hi: "पर्यावरण",
  },
  {
    name: "General",
    slug: "general",
    icon: "📰",
    hi: "सामान्य",
  },
  {
    name: "Government",
    slug: "government",
    icon: "🏛️",
    hi: "सरकार",
  },
  {
    name: "Health",
    slug: "health",
    icon: "🩺",
    hi: "स्वास्थ्य",
  },
  {
    name: "International",
    slug: "international",
    icon: "🌐",
    hi: "अंतरराष्ट्रीय",
  },
  {
    name: "Jobs",
    slug: "jobs",
    icon: "💼",
    hi: "रोजगार",
  },
  {
    name: "Lifestyle",
    slug: "lifestyle",
    icon: "✨",
    hi: "जीवनशैली",
  },
  {
    name: "National",
    slug: "national",
    icon: "🌍",
    hi: "राष्ट्रीय",
  },
  {
    name: "Politics",
    slug: "politics",
    icon: "🏛️",
    hi: "राजनीति",
  },
  {
    name: "Science",
    slug: "science",
    icon: "🔬",
    hi: "विज्ञान",
  },
  {
    name: "Social",
    slug: "social",
    icon: "👥",
    hi: "सामाजिक",
  },
  {
    name: "Sports",
    slug: "sports",
    icon: "🏆",
    hi: "खेल",
  },
  {
    name: "Technology",
    slug: "technology",
    icon: "💻",
    hi: "तकनीक",
  },
  {
    name: "Tourism",
    slug: "tourism",
    icon: "✈️",
    hi: "पर्यटन",
  },
  {
    name: "Traffic",
    slug: "traffic",
    icon: "🚦",
    hi: "यातायात",
  },
  {
    name: "Weather",
    slug: "weather",
    icon: "🌦️",
    hi: "मौसम",
  },
];

// STATE FILTERS

export const STATE_FILTERS = [
  // States
  { name: "Andhra Pradesh", slug: "andhra-pradesh", icon: "", hi: "आंध्र प्रदेश" },
  { name: "Arunachal Pradesh", slug: "arunachal-pradesh", icon: "", hi: "अरुणाचल प्रदेश" },
  { name: "Assam", slug: "assam", icon: "", hi: "असम" },
  { name: "Bihar", slug: "bihar", icon: "", hi: "बिहार" },
  { name: "Chhattisgarh", slug: "chhattisgarh", icon: "", hi: "छत्तीसगढ़" },
  { name: "Goa", slug: "goa", icon: "", hi: "गोवा" },
  { name: "Gujarat", slug: "gujarat", icon: "", hi: "गुजरात" },
  { name: "Haryana", slug: "haryana", icon: "", hi: "हरियाणा" },
  { name: "Himachal Pradesh", slug: "himachal-pradesh", icon: "", hi: "हिमाचल प्रदेश" },
  { name: "Jharkhand", slug: "jharkhand", icon: "", hi: "झारखंड" },
  { name: "Karnataka", slug: "karnataka", icon: "", hi: "कर्नाटक" },
  { name: "Kerala", slug: "kerala", icon: "", hi: "केरल" },
  { name: "Madhya Pradesh", slug: "madhya-pradesh", icon: "", hi: "मध्य प्रदेश" },
  { name: "Maharashtra", slug: "maharashtra", icon: "", hi: "महाराष्ट्र" },
  { name: "Manipur", slug: "manipur", icon: "", hi: "मणिपुर" },
  { name: "Meghalaya", slug: "meghalaya", icon: "", hi: "मेघालय" },
  { name: "Mizoram", slug: "mizoram", icon: "", hi: "मिजोरम" },
  { name: "Nagaland", slug: "nagaland", icon: "", hi: "नागालैंड" },
  { name: "Odisha", slug: "odisha", icon: "", hi: "ओडिशा" },
  { name: "Punjab", slug: "punjab", icon: "", hi: "पंजाब" },
  { name: "Rajasthan", slug: "rajasthan", icon: "", hi: "राजस्थान" },
  { name: "Sikkim", slug: "sikkim", icon: "", hi: "सिक्किम" },
  { name: "Tamil Nadu", slug: "tamil-nadu", icon: "", hi: "तमिलनाडु" },
  { name: "Telangana", slug: "telangana", icon: "", hi: "तेलंगाना" },
  { name: "Tripura", slug: "tripura", icon: "", hi: "त्रिपुरा" },
  { name: "Uttar Pradesh", slug: "uttar-pradesh", icon: "", hi: "उत्तर प्रदेश" },
  { name: "Uttarakhand", slug: "uttarakhand", icon: "", hi: "उत्तराखंड" },
  { name: "West Bengal", slug: "west-bengal", icon: "", hi: "पश्चिम बंगाल" },
  // Union Territories
  { name: "Andaman and Nicobar Islands", slug: "andaman-and-nicobar-islands", icon: "", hi: "अंडमान और निकोबार द्वीप समूह" },
  { name: "Chandigarh", slug: "chandigarh", icon: "", hi: "चंडीगढ़" },
  { name: "Dadra and Nagar Haveli and Daman and Diu", slug: "dadra-and-nagar-haveli-and-daman-and-diu", icon: "", hi: "दादरा और नगर हवेली और दमन और दीव" },
  { name: "Delhi", slug: "delhi", icon: "", hi: "दिल्ली" },
  { name: "Jammu and Kashmir", slug: "jammu-and-kashmir", icon: "", hi: "जम्मू और कश्मीर" },
  { name: "Ladakh", slug: "ladakh", icon: "", hi: "लद्दाख" },
  { name: "Lakshadweep", slug: "lakshadweep", icon: "", hi: "लक्षद्वीप" },
  { name: "Puducherry", slug: "puducherry", icon: "", hi: "पुदुचेरी" },
];

// NORMALIZE HELPERS

export const cleanText = (value) =>
  String(value ?? "").trim();

export const toSlug = (value) =>
  cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// LEGACY CATEGORY ALIASES

const LEGACY_CATEGORY_SLUGS = {
  economy: "business",
  "public-interest": "social",
  "public interest": "social",
  local: "general",
  development: "general",
  travel: "tourism",
};

// NORMALIZE CATEGORY

export const normalizeCategory = (value) => {
  const text = cleanText(value);

  if (!text) {
    return "";
  }

  const slug = toSlug(text);

  const matched = CATEGORIES.find(
    (item) => item.slug === slug,
  );

  if (matched) {
    return matched.slug;
  }

  return LEGACY_CATEGORY_SLUGS[slug] || "";
};

// NORMALIZE STATE

export const normalizeState = (value) => {
  const text = cleanText(value);

  if (!text) {
    return "";
  }

  const slug = toSlug(text);

  const matched = STATE_FILTERS.find(
    (item) => item.slug === slug,
  );

  return matched ? matched.name : text;
};

// DISPLAY NAME HELPERS

export const getCategoryLabel = (value, language) => {
  const slug = normalizeCategory(value);

  const matched = CATEGORIES.find(
    (item) => item.slug === slug,
  );

  if (!matched) {
    return cleanText(value);
  }

  return language === "hi"
    ? matched.hi
    : matched.name;
};

export const getStateLabel = (value, language) => {
  const name = normalizeState(value);

  const matched = STATE_FILTERS.find(
    (item) => item.name === name,
  );

  if (!matched) {
    return name;
  }

  return language === "hi"
    ? matched.hi
    : matched.name;
};

// BUILD FILTER URL

export const buildNewsFilterUrl = ({
  category,
  state,
  search,
  page = 1,
} = {}) => {
  const params = new URLSearchParams();

  const categorySlug = normalizeCategory(category);

  const stateName = normalizeState(state);

  if (stateName) {
    params.set("state", stateName);
  }

  const searchValue = cleanText(search);

  if (searchValue) {
    params.set("search", searchValue);
  }

  if (!categorySlug || page !== 1) {
    params.set("page", String(page));
  }

  const query = params.toString();
  const pathname = categorySlug
    ? `/news/category/${categorySlug}`
    : "/news";

  return query ? `${pathname}?${query}` : pathname;
};

// CATEGORY NAME -> SLUG MAP

export const CATEGORY_SLUG_BY_NAME =
  CATEGORIES.reduce((acc, item) => {
    acc[item.name.toLowerCase()] = item.slug;

    return acc;
  }, {});