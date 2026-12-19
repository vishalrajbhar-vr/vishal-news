import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

import BreakingNews from "../models/BreakingNews.js";
import { findPublishedNewsByKey } from "./newsController.js";
import { cleanText } from "../utils/newsTaxonomy.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_SITE_NAME = process.env.SITE_NAME || "News Tooth";
const DEFAULT_SITE_URL = "https://www.newstooth.in";
const DEFAULT_TITLE = `${DEFAULT_SITE_NAME} | Latest News, Breaking News & Updates`;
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

const isLocalHostName = (host) =>
  !host ||
  /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(String(host).trim());

const resolveOrigins = (req) => {
  const configuredSiteUrl = String(process.env.PUBLIC_SITE_URL || "")
    .trim()
    .replace(/\/+$/, "");

  const rawHost = String(
    req.headers["x-forwarded-host"] || req.headers.host || ""
  )
    .split(",")[0]
    .trim();

  const siteOrigin =
    configuredSiteUrl ||
    (isLocalHostName(rawHost) ? DEFAULT_SITE_URL : `https://${rawHost}`);

  const configuredBackendUrl = String(process.env.PUBLIC_BACKEND_URL || "")
    .trim()
    .replace(/\/+$/, "");

  const backendOrigin = configuredBackendUrl || siteOrigin;

  return { siteOrigin, backendOrigin };
};

const resolveImageUrl = (rawImage, siteOrigin, backendOrigin) => {
  const fallback = `${siteOrigin}/images/News_tooth.jpeg`;
  const value = String(rawImage || "").trim();

  if (!value) {
    return fallback;
  }

  let absoluteUrl = value;

  if (!/^https?:\/\//i.test(value)) {
    const base = value.startsWith("/uploads") ? backendOrigin : siteOrigin;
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
      backendOrigin
    );
  }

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

const findBreakingNewsByKey = async (rawKey) => {
  const key = cleanText(rawKey);
  if (!key) return null;

  const identityFilter = mongoose.Types.ObjectId.isValid(key)
    ? { $or: [{ _id: key }, { slug: key }] }
    : { slug: key };

  return BreakingNews.findOne({
    $and: [
      identityFilter,
      {
        $or: [
          { status: "PUBLISHED" },
          { status: { $exists: false } },
        ],
      },
    ],
  });
};

const readBuiltIndexHtml = () => {
  const configuredPath = process.env.FRONTEND_DIST_PATH
    ? path.resolve(process.env.FRONTEND_DIST_PATH, "index.html")
    : null;

  const candidates = [
    ...(configuredPath ? [configuredPath] : []),
    path.resolve(__dirname, "../../frontend/dist/index.html"),
  ];

  for (const filePath of candidates) {
    try {
      const content = fs.readFileSync(filePath, "utf8");
      if (
        content &&
        content.includes('id="root"') &&
        !content.includes("/src/main.jsx")
      ) {
        return content;
      }
    } catch {
      // try next candidate
    }
  }

  return null;
};

const injectMetaIntoHtml = (templateHtml, metaTags, pageTitle) => {
  const cleaned = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+[^>]*name=["']description["'][^>]*>/gi, "")
    .replace(/<meta\s+[^>]*property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta\s+[^>]*name=["']twitter:[^"']+["'][^>]*>/gi, "")
    .replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>/gi, "");

  return cleaned.replace(
    /<\/head>/i,
    `<title>${escapeHtml(pageTitle)}</title>\n${metaTags}\n</head>`
  );
};

export const renderNewsPreviewHtml = async (req, res) => {
  try {
    let rawKey = String(req.params?.id || "").trim();
    try {
      rawKey = decodeURIComponent(rawKey);
    } catch {
      // keep rawKey if malformed URI sequence
    }

    const { siteOrigin, backendOrigin } = resolveOrigins(req);

    const article =
      (await findPublishedNewsByKey(rawKey)) ||
      (await findBreakingNewsByKey(rawKey));

    const statusCode = article ? 200 : 404;

    const rawTitle = article ? pickLocalizedField(article, "title") : "";
    const ogTitle = rawTitle || (article ? DEFAULT_TITLE : `News Not Found | ${DEFAULT_SITE_NAME}`);
    const pageTitle = rawTitle
      ? `${rawTitle} | ${DEFAULT_SITE_NAME}`
      : article
        ? DEFAULT_TITLE
        : `News Not Found | ${DEFAULT_SITE_NAME}`;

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

    const canonicalUrl = rawKey
      ? `${siteOrigin}/news/${encodeURIComponent(rawKey)}`
      : siteOrigin;

    const metaTags = `    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="${article ? "article" : "website"}" />
    <meta property="og:site_name" content="${escapeHtml(DEFAULT_SITE_NAME)}" />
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

    const templateHtml = readBuiltIndexHtml();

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
      article
        ? "public, max-age=300, stale-while-revalidate=600"
        : "no-store"
    );

    return res.status(statusCode).send(html);
  } catch (error) {
    console.error("NEWS PREVIEW RENDER ERROR:", error);

    return res.status(500).send("Unable to load news preview.");
  }
};
