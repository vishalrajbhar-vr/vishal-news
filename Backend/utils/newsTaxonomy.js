export const STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

// REGIONS

export const REGIONS = [
  "EAST",
  "WEST",
  "NORTH",
  "SOUTH",
];

// CATEGORIES (A -> Z)

export const CATEGORIES = [
  "Agriculture",
  "Auto",
  "Business",
  "Crime",
  "Culture",
  "Education",
  "Entertainment",
  "Environment",
  "General",
  "Government",
  "Health",
  "International",
  "Jobs",
  "Lifestyle",
  "National",
  "Other",
  "Politics",
  "Science",
  "Social",
  "Sports",
  "Technology",
  "Tourism",
  "Traffic",
  "Weather",
];

// LEGACY CATEGORY ALIASES

export const LEGACY_CATEGORY_ALIASES = {
  economy: "Business",
  "economy news": "Business",
  "financial": "Business",
  finance: "Business",
  travel: "Tourism",
  tourism: "Tourism",
  "public interest": "Social",
  "public-interest": "Social",
  local: "General",
  development: "General",
};

// TEXT HELPERS

export const cleanText = (value) => String(value ?? "").trim();

export const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// SLUG HELPERS

export const toSlug = (value) =>
  cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// NORMALIZE CATEGORY

export const normalizeCategory = (value) => {
  const text = cleanText(value);

  if (!text) {
    return "";
  }

  const matched = CATEGORIES.find(
    (item) => item.toLowerCase() === text.toLowerCase(),
  );

  if (matched) {
    return matched;
  }

  const alias = LEGACY_CATEGORY_ALIASES[text.toLowerCase()];

  if (alias) {
    return alias;
  }

  const aliasBySlug = LEGACY_CATEGORY_ALIASES[toSlug(text)];

  if (aliasBySlug) {
    return aliasBySlug;
  }

  return text;
};

// NORMALIZE STATE

export const normalizeState = (value) => {
  const text = cleanText(value);

  if (!text) {
    return "";
  }

  const matched = STATES.find(
    (item) => item.toLowerCase() === text.toLowerCase(),
  );

  if (matched) {
    return matched;
  }

  const bySlug = STATES.find(
    (item) => toSlug(item) === toSlug(text),
  );

  return bySlug || text;
};

// VALIDATORS

export const isValidCategory = (value) =>
  CATEGORIES.some(
    (item) => item.toLowerCase() === cleanText(value).toLowerCase(),
  );

export const isValidState = (value) =>
  STATES.some(
    (item) => item.toLowerCase() === cleanText(value).toLowerCase(),
  );

export const isValidRegion = (value) =>
  REGIONS.some(
    (item) =>
      item.toLowerCase() ===
      cleanText(value).toLowerCase(),
  );

// EXACT MATCH REGEX

export const exactMatchRegex = (value) => {
  const text = cleanText(value).replace(/\s+/g, " ");

  if (!text) {
    return null;
  }

  return new RegExp(`^${escapeRegex(text)}$`, "i");
};

// BUILD NEWS FILTER

export const buildNewsFilter = (query = {}, { publishedOnly = false } = {}) => {
  const filter = {};

  if (publishedOnly) {
    filter.status = "PUBLISHED";
  }

  // CATEGORY FILTER

  const categoryValue = cleanText(query.category);

  if (categoryValue && categoryValue.toUpperCase() !== "ALL") {
    const categoryName = normalizeCategory(categoryValue);

    if (categoryName) {
      filter.category = exactMatchRegex(categoryName);
    }
  }

  // STATE FILTER

  const stateValue = cleanText(query.state);

  if (stateValue && stateValue.toUpperCase() !== "ALL") {
    const stateName = normalizeState(stateValue);

    if (stateName) {
      const stateRegex = exactMatchRegex(stateName);

      filter.$or = [
        { state: stateRegex },

        {
          category: exactMatchRegex(stateName),
        },
      ];
    }
  }

  // SEARCH FILTER

  const searchValue = cleanText(query.search);

  if (searchValue) {
    const searchRegex = new RegExp(
      escapeRegex(searchValue),
      "i",
    );

    const searchConditions = [
      { title: searchRegex },
      { description: searchRegex },
      { content: searchRegex },
      { category: searchRegex },
      { city: searchRegex },
      { area: searchRegex },
      { district: searchRegex },
      { location: searchRegex },
      { state: searchRegex },
    ];

    filter.$and = filter.$and || [];

    filter.$and.push({
      $or: searchConditions,
    });
  }

  return filter;
};