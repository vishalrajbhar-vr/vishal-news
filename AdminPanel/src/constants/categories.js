// NEWS TAXONOMY (SHARED SOURCE OF TRUTH)

// CATEGORIES (A -> Z)

export const CATEGORY_NAMES = [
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

// STATES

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

// HELPERS

export const cleanText = (value) =>
  String(value ?? "").trim();

export const toSlug = (value) =>
  cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// MATCH CATEGORY / STATE VALUE

const matchByName = (list, value) => {
  const text = cleanText(value);

  if (!text) {
    return "";
  }

  const lower = text.toLowerCase();

  const exact = list.find(
    (item) => item.toLowerCase() === lower,
  );

  if (exact) {
    return exact;
  }

  const bySlug = list.find(
    (item) => toSlug(item) === toSlug(text),
  );

  return bySlug || text;
};

export const matchCategoryValue = (value) =>
  matchByName(CATEGORY_NAMES, value);

export const matchStateValue = (value) =>
  matchByName(STATES, value);

export const isValidCategory = (value) =>
  CATEGORY_NAMES.some(
    (item) =>
      item.toLowerCase() ===
      cleanText(value).toLowerCase(),
  );

export const isValidState = (value) =>
  STATES.some(
    (item) =>
      item.toLowerCase() ===
      cleanText(value).toLowerCase(),
  );