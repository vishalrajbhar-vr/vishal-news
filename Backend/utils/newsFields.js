const parseNewsTerms = (value, label, singularLabel) => {
  if (value === undefined || value === null || value === "") {
    return { terms: [] };
  }

  let terms = value;

  if (typeof terms === "string") {
    const trimmedTerms = terms.trim();

    if (trimmedTerms.startsWith("[")) {
      try {
        terms = JSON.parse(trimmedTerms);
      } catch {
        return { error: `News ${label} must be valid JSON.` };
      }
    } else {
      terms = trimmedTerms.split(",");
    }
  }

  if (!Array.isArray(terms) || terms.length > 20) {
    return {
      error: `News ${label} must be a list of no more than 20 items.`,
    };
  }

  const normalizedTerms = [];
  const seenTerms = new Set();

  for (const term of terms) {
    if (typeof term !== "string" || term.trim().length > 50) {
      return {
        error: `Each news ${singularLabel} must be text under 50 characters.`,
      };
    }

    const normalizedTerm = term.trim();
    const key = normalizedTerm.toLowerCase();

    if (normalizedTerm && !seenTerms.has(key)) {
      normalizedTerms.push(normalizedTerm);
      seenTerms.add(key);
    }
  }

  return { terms: normalizedTerms };
};

export const parseNewsTags = (value) => {
  const result = parseNewsTerms(value, "tags", "tag");
  return result.error ? result : { tags: result.terms };
};

export const parseNewsKeywords = (value) => {
  const result = parseNewsTerms(value, "keywords", "keyword");
  return result.error ? result : { keywords: result.terms };
};

export const isValidNewsSlug = (slug) =>
  typeof slug === "string" &&
  slug.length <= 180 &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

export const createLegacyNewsSlug = (title, id) => {
  const titleSlug = String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || "news";
  const text = String(id || "");
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }

  return `${titleSlug}-${hash.toString(36)}`;
};
