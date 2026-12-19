/* global process */
import fs from "node:fs";
import path from "node:path";

const DEFAULT_TITLE = "News Tooth | Latest News, Breaking News & Updates";
const DEFAULT_DESCRIPTION =
  "News Tooth is an independent digital news publication covering national, international, business, sports, technology and news from across India.";

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });

const stripHtml = (value) =>
  String(value ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

const toShortDescription = (value, maxLength = 160) => {
  const text = stripHtml(value);

  if (text.length <= maxLength) {
    return text;
  }

  const cutoff = text.lastIndexOf(" ", maxLength);
  const length = cutoff > maxLength * 0.75 ? cutoff : maxLength;

  return `${text.slice(0, length).trimEnd()}…`;
};

const createSlug = (value) =>
  String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const createUniqueSuffix = (value) => {
  const text = String(value || "");
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }

  return hash.toString(36);
};

const createLegacySlug = (title, id) => {
  const titleSlug = createSlug(title) || "news";
  return `${titleSlug}-${createUniqueSuffix(id)}`;
};

const pickLocalizedField = (item, field) => {
  const hiValue = item?.translations?.hi?.[field];
  if (typeof hiValue === "string" && hiValue.trim()) {
    return hiValue.trim();
  }

  const enValue = item?.translations?.en?.[field];
  if (typeof enValue === "string" && enValue.trim()) {
    return enValue.trim();
  }

  const baseValue = item?.[field];
  return typeof baseValue === "string" ? baseValue.trim() : "";
};

const resolveImageUrl = (rawImage, siteOrigin, backendOrigin) => {
  const fallback = `${siteOrigin}/images/News_tooth.jpeg`;
  const value = String(rawImage || "").trim();

  if (!value) {
    return fallback;
  }

  let absoluteUrl = value;

  if (!/^https?:\/\//i.test(value)) {
    const base = backendOrigin || siteOrigin;
    absoluteUrl = value.startsWith("/")
      ? `${base}${value}`
      : `${base}/${value}`;
  }

  if (/^http:\/\/res\.cloudinary\.com\//i.test(absoluteUrl)) {
    absoluteUrl = absoluteUrl.replace(/^http:\/\//i, "https://");
  }

  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(absoluteUrl)) {
    absoluteUrl = absoluteUrl.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
      backendOrigin || siteOrigin
    );
  }

  // Convert non-JPEG/PNG Cloudinary uploads (e.g. WebP) to JPEG for WhatsApp compatibility
  if (
    absoluteUrl.includes("res.cloudinary.com/") &&
    absoluteUrl.includes("/image/upload/") &&
    !/\.(jpe?g|png)(?:$|\?)/i.test(absoluteUrl) &&
    !absoluteUrl.includes("/image/upload/f_")
  ) {
    return absoluteUrl.replace(
      "/image/upload/",
      "/image/upload/f_jpg,q_auto/"
    );
  }

  return absoluteUrl;
};

const fetchJsonWithTimeout = async (url, timeoutMs = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
};

const findMatchingNews = async (id, apiBaseUrl) => {
  if (!id || !apiBaseUrl) {
    return { article: null, notFound: false };
  }

  const singlePublishedRes = await fetchJsonWithTimeout(
    `${apiBaseUrl}/news/published/${encodeURIComponent(id)}`
  );

  if (singlePublishedRes.ok && singlePublishedRes.data?.success && singlePublishedRes.data?.news) {
    return { article: singlePublishedRes.data.news, notFound: false };
  }

  const breakingRes = await fetchJsonWithTimeout(
    `${apiBaseUrl}/news/breaking/${encodeURIComponent(id)}`
  );

  if (breakingRes.ok && breakingRes.data?.success && breakingRes.data?.breakingNews) {
    return { article: breakingRes.data.breakingNews, notFound: false };
  }

  // Only fall back to scanning the full list if the single-article route is unavailable (e.g. 401/network)
  if (singlePublishedRes.status !== 404) {
    const publishedRes = await fetchJsonWithTimeout(
      `${apiBaseUrl}/news/published`
    );

    if (publishedRes.ok && publishedRes.data?.success && Array.isArray(publishedRes.data.news)) {
      const match = publishedRes.data.news.find((item) => {
        const itemId = String(item?._id || item?.id || "");
        const itemSlug = String(item?.slug || "");
        const fallbackSlug = createLegacySlug(item?.title, itemId);

        return itemId === id || itemSlug === id || fallbackSlug === id;
      });

      if (match) {
        return { article: match, notFound: false };
      }

      return { article: null, notFound: true };
    }
  }

  return {
    article: null,
    notFound: singlePublishedRes.status === 404 && breakingRes.status === 404,
  };
};

const readBuiltIndexHtml = async (siteOrigin) => {
  const candidates = [
    path.join(process.cwd(), "dist", "index.html"),
    path.join(process.cwd(), "frontend", "dist", "index.html"),
    path.join(process.cwd(), "index.html"),
  ];

  for (const distIndexPath of candidates) {
    try {
      const content = fs.readFileSync(distIndexPath, "utf8");
      if (content && content.includes('id="root"') && !content.includes("/src/main.jsx")) {
        return content;
      }
    } catch {
      // try next candidate
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(`${siteOrigin}/index.html`, {
      signal: controller.signal,
      headers: { "user-agent": "news-preview-internal" },
    });
    clearTimeout(timer);
    if (response.ok) {
      const text = await response.text();
      if (text && text.includes('id="root"') && !text.includes("/src/main.jsx")) {
        return text;
      }
    }
  } catch {
    // fall back to minimal HTML below
  }

  return null;
};

const injectMetaIntoHtml = (templateHtml, metaTags, pageTitle) => {
  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+[^>]*name=["']description["'][^>]*>/gi, "")
    .replace(/<meta\s+[^>]*property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta\s+[^>]*name=["']twitter:[^"']+["'][^>]*>/gi, "")
    .replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>/gi, "");

  const headInjection = `<title>${escapeHtml(pageTitle)}</title>\n${metaTags}\n</head>`;
  return html.replace(/<\/head>/i, headInjection);
};

export default async function handler(req, res) {
  try {
    const configuredSiteUrl = String(process.env.PUBLIC_SITE_URL || "")
      .trim()
      .replace(/\/+$/, "");
    const host = String(
      req.headers["x-forwarded-host"] || req.headers.host || ""
    )
      .split(",")[0]
      .trim();
    const isLocalHost =
      !host ||
      /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host);
    const siteOrigin =
      configuredSiteUrl ||
      (isLocalHost ? "https://www.newstooth.in" : `https://${host}`);

    const queryId = req.query?.id;
    const rawId = Array.isArray(queryId)
      ? String(queryId[0] || "")
      : typeof queryId === "string"
        ? queryId
        : String(req.url || "")
          .split("?")[0]
          .replace(/^\/+news\/?/, "");

    let id = rawId.trim();
    try {
      id = decodeURIComponent(id);
    } catch {
      // keep rawId if malformed URI sequence
    }

  const apiBaseUrl = String(
    process.env.VITE_API_URL ||
    process.env.API_URL ||
    process.env.BACKEND_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  const rawBackendOrigin = String(
    process.env.PUBLIC_BACKEND_URL ||
    process.env.VITE_BACKEND_URL ||
    (apiBaseUrl ? apiBaseUrl.replace(/\/api$/i, "") : "")
  )
    .trim()
    .replace(/\/+$/, "");

  const backendOrigin =
    rawBackendOrigin && !/localhost|127\.0\.0\.1/i.test(rawBackendOrigin)
      ? rawBackendOrigin
      : siteOrigin;

  const [{ article, notFound }, templateHtml] = await Promise.all([
    findMatchingNews(id, apiBaseUrl),
    readBuiltIndexHtml(siteOrigin),
  ]);

  const statusCode = notFound ? 404 : 200;

  const rawTitle = article ? pickLocalizedField(article, "title") : "";
  const ogTitle =
    rawTitle || (notFound ? "News Not Found | News Tooth" : DEFAULT_TITLE);
  const pageTitle = rawTitle
    ? `${rawTitle} | News Tooth`
    : ogTitle;

  const rawDescription = article
    ? pickLocalizedField(article, "description") ||
    pickLocalizedField(article, "content")
    : "";
  const description =
    toShortDescription(rawDescription, 160) || DEFAULT_DESCRIPTION;

  const imageUrl = resolveImageUrl(
    article?.image ||
    article?.imageUrl ||
    article?.thumbnail ||
    article?.featuredImage,
    siteOrigin,
    backendOrigin
  );

  const canonicalUrl = id
    ? `${siteOrigin}/news/${encodeURIComponent(id)}`
    : siteOrigin;

  const metaTags = `    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="${article ? "article" : "website"}" />
    <meta property="og:site_name" content="News Tooth" />
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:alt" content="${escapeHtml(ogTitle)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`;

  const html = templateHtml
    ? injectMetaIntoHtml(templateHtml, metaTags, pageTitle)
    : `<!doctype html>
<html lang="hi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(pageTitle)}</title>
${metaTags}
  </head>
  <body>
    <main>
      <h1>${escapeHtml(ogTitle)}</h1>
      <p>${escapeHtml(description)}</p>
      <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(ogTitle)}" />
    </main>
  </body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      notFound
        ? "no-store"
        : "public, s-maxage=300, stale-while-revalidate=600"
    );
    res.status(statusCode).send(html);
  } catch (error) {
    const fallbackHtml = `<!doctype html>
<html lang="hi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(DEFAULT_TITLE)}</title>
    <meta name="description" content="${escapeHtml(DEFAULT_DESCRIPTION)}" />
  </head>
  <body><div id="root"></div></body>
</html>`;
    console.error("news-preview error:", error);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.status(200).send(fallbackHtml);
  }
}
