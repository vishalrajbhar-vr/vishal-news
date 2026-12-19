// DEDUPLICATE NEWS

export const getNewsId = (item) =>
  item?.id || item?._id || item?.slug || "";

export const getNewsKey = (item) =>
  String(getNewsId(item) || "");

// DEDUPLICATE — order preserve karte hue

export const deduplicateNews = (items = []) => {
  const seen = new Set();

  const unique = [];

  for (const item of items) {
    const key = getNewsKey(item);

    if (!key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    unique.push(item);
  }

  return unique;
};

// SEEN SET — page-level registry.

export const createSeenSet = () => new Set();

export const isSeen = (seen, item) =>
  seen.has(getNewsKey(item));

// TAKE UNSEEN — limit tak sirf aisi

export const takeUnseen = (
  items = [],
  limit = Infinity,
  seen = new Set()
) => {
  const picked = [];

  if (!(limit > 0)) {
    return picked;
  }

  for (const item of items) {
    if (picked.length >= limit) {
      break;
    }

    const key = getNewsKey(item);

    if (!key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    picked.push(item);
  }

  return picked;
};

// FILTER UNSEEN — bachi hui stories

export const filterUnseen = (
  items = [],
  seen = new Set()
) =>
  items.filter((item) => {
    const key = getNewsKey(item);

    return Boolean(key) && !seen.has(key);
  });
