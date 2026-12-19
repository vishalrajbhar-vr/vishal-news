import mongoose from "mongoose";
import News from "../models/news.js";
import SuperAdminNotification from "../models/SuperAdminNotification.js";
import createSuperAdminNotification from "../utils/createSuperAdminNotification.js";
import sendEmail from "../utils/sendEmail.js";

// SHARED TAXONOMY

import {
  STATES,
  CATEGORIES,
  cleanText,
  toSlug,
  isValidRegion,
  isValidState,
  isValidCategory,
  normalizeState,
  normalizeCategory,
  buildNewsFilter,
} from "../utils/newsTaxonomy.js";
import { getNewsFieldsWithoutHindiText } from "../utils/newsLanguage.js";
import {
  createLegacyNewsSlug,
  isValidNewsSlug,
  parseNewsKeywords,
  parseNewsTags,
} from "../utils/newsFields.js";

// REGION-WISE UP DISTRICTS

const REGION_DISTRICTS = {
  EAST: [
    "Ayodhya",
    "Ambedkar Nagar",
    "Barabanki",
    "Sultanpur",
    "Amethi",
    "Gorakhpur",
    "Deoria",
    "Maharajganj",
    "Kushinagar",
    "Prayagraj",
    "Kaushambi",
    "Fatehpur",
    "Pratapgarh",
    "Varanasi",
    "Chandauli",
    "Jaunpur",
    "Ghazipur",
    "Mirzapur",
    "Sant Ravidas Nagar (Bhadohi)",
    "Sonbhadra",
    "Azamgarh",
    "Ballia",
    "Mau",
    "Gonda",
    "Bahraich",
    "Balrampur",
    "Shravasti",
    "Basti",
    "Sant Kabir Nagar",
    "Siddharthnagar",
  ],

  WEST: [
    "Agra",
    "Firozabad",
    "Mainpuri",
    "Mathura",
    "Aligarh",
    "Hathras",
    "Kasganj",
    "Etah",
    "Moradabad",
    "Bijnor",
    "Sambhal",
    "Rampur",
    "Amroha",
    "Meerut",
    "Bulandshahr",
    "Hapur",
    "Baghpat",
    "Gautam Buddha Nagar",
    "Ghaziabad",
    "Muzaffarnagar",
    "Shamli",
    "Saharanpur",
    "Bareilly",
    "Budaun",
    "Pilibhit",
    "Shahjahanpur",
  ],

  NORTH: [
    "Kanpur Nagar",
    "Kanpur Dehat",
    "Etawah",
    "Auraiya",
    "Farrukhabad",
    "Kannauj",
    "Lucknow",
    "Hardoi",
    "Lakhimpur Kheri",
    "Rae Bareli",
    "Sitapur",
    "Unnao",
  ],

  SOUTH: [
    "Jhansi",
    "Jalaun",
    "Lalitpur",
    "Banda",
    "Chitrakoot",
    "Hamirpur",
    "Mahoba",
  ],
};

// REGION + DISTRICT HELPERS

export const getAllRegions = () => Object.keys(REGION_DISTRICTS);

export const getDistrictsByRegion = (region) =>
  REGION_DISTRICTS[String(region || "").toUpperCase()] || [];

// LOCATION FIELDS

const readLocationFields = (body = {}) => {
  const city = cleanText(body.city) || cleanText(body.district);

  const area = cleanText(body.area) || cleanText(body.location);

  return { city, area };
};

const readTranslations = (value) => {
  if (value === undefined) {
    return { translations: {} };
  }

  let translations = value;

  if (typeof translations === "string") {
    try {
      translations = JSON.parse(translations);
    } catch {
      return { error: "News translations must be valid JSON." };
    }
  }

  if (
    !translations ||
    typeof translations !== "object" ||
    Array.isArray(translations)
  ) {
    return { error: "News translations must be an object." };
  }

  const normalized = {};
  const fields = ["title", "description", "content", "city", "area"];

  for (const language of ["en", "hi"]) {
    const languageValues = translations[language];

    if (languageValues === undefined) {
      continue;
    }

    if (
      !languageValues ||
      typeof languageValues !== "object" ||
      Array.isArray(languageValues)
    ) {
      return { error: "News translations contain invalid language data." };
    }

    normalized[language] = {};

    for (const field of fields) {
      const text = languageValues[field];

      if (text === undefined) {
        continue;
      }

      if (typeof text !== "string" || text.length > 10000) {
        return { error: "Translated news fields must be text under 10000 characters." };
      }

      normalized[language][field] = text.trim();
    }
  }

  return { translations: normalized };
};

const getRegionByCity = (city) => {
  const value = cleanText(city).toLowerCase();

  if (!value) {
    return "";
  }

  for (const region of getAllRegions()) {
    const matched = getDistrictsByRegion(region).find(
      (district) =>
        cleanText(district).toLowerCase() === value,
    );

    if (matched) {
      return region;
    }
  }

  return "";
};

// RESPONSE SERIALIZER

const serializeNews = (news) => {
  if (!news) {
    return news;
  }

  if (Array.isArray(news)) {
    return news.map(serializeNews);
  }

  const data =
    typeof news.toObject === "function"
      ? news.toObject()
      : { ...news };

  data.city = cleanText(data.city) || cleanText(data.district);
  data.area = cleanText(data.area) || cleanText(data.location);
  data.district = data.district || data.city;
  data.location = data.location || data.area;
  data.slug =
    cleanText(data.slug) ||
    createLegacyNewsSlug(data.title, data._id || data.id);
  data.tags = Array.isArray(data.tags) ? data.tags : [];

  data.categorySlug = toSlug(data.category);
  data.stateSlug = toSlug(data.state);

  return data;
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const notifyNewsSubmitter = async (news, { subject, message }) => {
  if (!news?.submittedByEmail) {
    return null;
  }

  try {
    await sendEmail({
      to: news.submittedByEmail,
      subject: `News Tooth: ${subject}`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
          <p>Hello ${escapeHtml(news.submittedByName || "there")},</p>
          <p>${escapeHtml(message)}</p>
          <p><strong>${escapeHtml(news.title)}</strong></p>
          <p>News Tooth Editorial Team</p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error("NEWS SUBMITTER EMAIL ERROR:", error);
    return false;
  }
};

const updateSubmissionNotificationAction = async (news, action) => {
  if (!news?.submittedByEmail) {
    return;
  }

  try {
    await SuperAdminNotification.updateMany(
      {
        relatedType: "News",
        relatedId: news._id,
        action: "SUBMITTED",
      },
      { $set: { action } }
    );
  } catch (error) {
    console.error("UPDATE NEWS SUBMISSION NOTIFICATION ERROR:", error);
  }
};

// SUPER ADMIN ROLE CHECK

const isSuperAdmin = (req) =>
  String(req.user?.role || "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_") === "super_admin";

const denyIfNotSuperAdmin = (req, res) => {
  if (!req.user?.id) {
    res.status(401).json({
      success: false,
      message: "Authentication required. Please login again.",
    });

    return true;
  }

  if (!isSuperAdmin(req)) {
    res.status(403).json({
      success: false,
      message: "Only Super Admin can perform this action.",
    });

    return true;
  }

  return false;
};

// REQUIRED FIELDS VALIDATION

const validatePublishableNews = (news) => {
  const requiredFields = [
    ["title", "News title is required"],
    ["content", "Full news content is required to publish"],
    ["state", "State is required to publish"],
    ["category", "Category is required to publish"],
    ["slug", "Slug is required to publish"],
  ];

  for (const [field, message] of requiredFields) {
    if (!cleanText(news[field])) {
      return message;
    }
  }

  if (getNewsFieldsWithoutHindiText(news).length) {
    return "प्रकाशित करने से पहले शीर्षक और पूरी खबर हिंदी में संपादित करें।";
  }

  if (!isValidState(news.state)) {
    return "Please select a valid state.";
  }

  if (!isValidCategory(news.category)) {
    return "Please select a valid category.";
  }

  if (!isValidNewsSlug(cleanText(news.slug))) {
    return "Slug must use lowercase letters, numbers, and hyphens only.";
  }

  return null;
};

// PUBLIC NEWS SUBMISSION

export const submitPublicNews = async (req, res) => {
  try {
    const name = cleanText(req.body.name);
    const email = cleanText(req.body.email).toLowerCase();
    const title = cleanText(req.body.title);
    const content = cleanText(req.body.content);
    const description =
      cleanText(req.body.description) || content.slice(0, 1200);
    const slug = cleanText(req.body.slug);
    const parsedTags = parseNewsTags(req.body.tags);
    const parsedKeywords = parseNewsKeywords(req.body.keywords);
    const state = normalizeState(req.body.state);
    const category = normalizeCategory(req.body.category);

    if (!name || !email || !title || !slug || !content) {
      return res.status(400).json({
        success: false,
        message: "Name, email, title, slug and news content are required.",
      });
    }

    if (parsedTags.error) {
      return res.status(400).json({
        success: false,
        message: parsedTags.error,
      });
    }

    if (parsedKeywords.error) {
      return res.status(400).json({
        success: false,
        message: parsedKeywords.error,
      });
    }

    if (!isValidNewsSlug(slug)) {
      return res.status(400).json({
        success: false,
        message: "Slug must use lowercase letters, numbers, and hyphens only.",
      });
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      title.length > 200 ||
      slug.length > 180 ||
      content.length > 10000 ||
      parsedTags.tags.some((tag) => tag.length > 50)
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (!isValidState(state) || !isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid state and category.",
      });
    }

    const news = await News.create({
      title,
      description,
      content,
      slug,
      tags: parsedTags.tags,
      keywords: parsedKeywords.keywords,
      state,
      category,
      image: req.file?.secure_url || req.file?.path || "",
      status: "PENDING",
      isBreaking: false,
      submittedByName: name,
      submittedByEmail: email,
      createdBy: null,
      createdByModel: "SuperAdmin",
    });

    const notification = await createSuperAdminNotification({
      title: "New News Submission",
      message: `${name} submitted a news story for review: "${title}"`,
      type: "News",
      relatedType: "News",
      relatedId: news._id,
      action: "SUBMITTED",
      contact: {
        name,
        email,
        subject: title,
      },
    });

    if (!notification) {
      const rollback = await News.deleteOne({ _id: news._id });

      if (!rollback.deletedCount) {
        console.error(
          "PUBLIC NEWS SUBMISSION ROLLBACK FAILED:",
          news._id.toString()
        );
      }

      throw new Error("Unable to create the admin submission notification.");
    }

    return res.status(201).json({
      success: true,
      message: "Your news has been submitted for review.",
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("PUBLIC NEWS SUBMISSION ERROR:", error);

    if (error?.code === 11000 && error?.keyPattern?.slug) {
      return res.status(409).json({
        success: false,
        message: "This slug is already in use. Please choose another slug.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit news right now.",
    });
  }
};

// CREATE NEWS

export const createNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const {
      title,
      description,
      content,
      category,
      status,
      isBreaking,
      state,
      region,
    } = req.body;

    const { city, area } = readLocationFields(req.body);
    const parsedTranslations = readTranslations(req.body.translations);
    const parsedTags = parseNewsTags(req.body.tags);
    const parsedKeywords = parseNewsKeywords(req.body.keywords);
    const slug = cleanText(req.body.slug);

    if (parsedTranslations.error) {
      return res.status(400).json({
        success: false,
        message: parsedTranslations.error,
      });
    }

    if (parsedTags.error) {
      return res.status(400).json({
        success: false,
        message: parsedTags.error,
      });
    }

    if (parsedKeywords.error) {
      return res.status(400).json({
        success: false,
        message: parsedKeywords.error,
      });
    }

    if (slug && !isValidNewsSlug(slug)) {
      return res.status(400).json({
        success: false,
        message: "Slug must use lowercase letters, numbers, and hyphens only.",
      });
    }

    // TITLE REQUIRED (DRAFT + PUBLISHED)

    if (!cleanText(title)) {
      return res.status(400).json({
        success: false,
        message: "News title is required",
      });
    }

    // STATE

    const stateValue = normalizeState(state);

    if (stateValue && !isValidState(stateValue)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid state.",
      });
    }

    // CATEGORY

    const categoryValue = normalizeCategory(category);

    if (categoryValue && !isValidCategory(categoryValue)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category.",
      });
    }

    // REGION

    const regionFromRequest = cleanText(region).toUpperCase();

    if (regionFromRequest && !isValidRegion(regionFromRequest)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid region.",
      });
    }

    const regionValue = regionFromRequest || getRegionByCity(city);

    // STATUS

    const newsStatus =
      cleanText(status).toUpperCase() === "PUBLISHED"
        ? "PUBLISHED"
        : "DRAFT";

    // IMAGE

    let imagePath = "";

    if (req.file) {
      imagePath = req.file.secure_url || req.file.path || "";
    }

    // PUBLISH VALIDATION

    if (newsStatus === "PUBLISHED") {
      const publishError = validatePublishableNews({
        title: cleanText(title),
        description: cleanText(description),
        content: cleanText(content),
        translations: parsedTranslations.translations,
        state: stateValue,
        category: categoryValue,
        slug,
      });

      if (publishError) {
        return res.status(400).json({
          success: false,
          message: publishError,
        });
      }
    }

    const news = await News.create({
      title: cleanText(title),

      description: cleanText(description),

      ...(slug ? { slug } : {}),

      tags: parsedTags.tags,
      keywords: parsedKeywords.keywords,

      content: content || "",

      translations: parsedTranslations.translations,

      image: imagePath,

      // LOCATION (city + area)

      city,
      area,
      district: city,
      location: area,

      region: regionValue,

      state: stateValue,

      category: categoryValue,

      status: newsStatus,

      isBreaking: isBreaking === true || isBreaking === "true",

      createdBy: req.user.id,

      createdByModel: "SuperAdmin",

      approvedBy:
        newsStatus === "PUBLISHED" ? req.user.id : null,

      approvedByModel: "SuperAdmin",
    });

    return res.status(201).json({
      success: true,
      message:
        newsStatus === "PUBLISHED"
          ? "News published successfully"
          : "News draft saved successfully",
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("CREATE NEWS ERROR:", error);

    if (error?.code === 11000 && error?.keyPattern?.slug) {
      return res.status(409).json({
        success: false,
        message: "This slug is already in use. Please choose another slug.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create news",
      error: error.message,
    });
  }
};

// GET SINGLE NEWS

export const getNewsById = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const { id } = req.params;

    const news = await News.findById(id)
      .populate("createdBy", "name email phone")
      .populate("approvedBy", "name email");

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      success: true,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("GET NEWS BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch news",
      error: error.message,
    });
  }
};

// GET ALL NEWS

export const getAllNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const { status } = req.query;

    // CATEGORY + STATE + SEARCH

    const filter = buildNewsFilter(req.query);

    // STATUS

    if (cleanText(status) && status !== "ALL") {
      const statuses = String(status)
        .split(",")
        .map((value) => cleanText(value).toUpperCase())
        .filter(Boolean);

      if (statuses.length > 0) {
        filter.status = { $in: statuses };
      }
    }

    const news = await News.find(filter)
      .populate("createdBy", "name email phone")
      .populate("approvedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: news.length,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("GET ALL NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all news",
      error: error.message,
    });
  }
};

// UPDATE / EDIT NEWS

export const updateMyNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const { id } = req.params;

    const {
      title,
      description,
      content,
      category,
      isBreaking,
      status,
      state,
      region,
    } = req.body;
    const requestedSlug = req.body.slug;

    const parsedTranslations =
      req.body.translations === undefined
        ? null
        : readTranslations(req.body.translations);

    if (parsedTranslations?.error) {
      return res.status(400).json({
        success: false,
        message: parsedTranslations.error,
      });
    }

    const parsedTags =
      req.body.tags === undefined
        ? null
        : parseNewsTags(req.body.tags);

    const parsedKeywords =
      req.body.keywords === undefined
        ? null
        : parseNewsKeywords(req.body.keywords);

    if (parsedTags?.error) {
      return res.status(400).json({
        success: false,
        message: parsedTags.error,
      });
    }

    if (parsedKeywords?.error) {
      return res.status(400).json({
        success: false,
        message: parsedKeywords.error,
      });
    }

    const news = await News.findById(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    if (title !== undefined) {
      if (!cleanText(title)) {
        return res.status(400).json({
          success: false,
          message: "News title is required",
        });
      }

      news.title = cleanText(title);
    }

    if (requestedSlug !== undefined) {
      const slug = cleanText(requestedSlug);

      if (slug && !isValidNewsSlug(slug)) {
        return res.status(400).json({
          success: false,
          message: "Slug must use lowercase letters, numbers, and hyphens only.",
        });
      }

      news.slug = slug || undefined;
    }

    if (parsedTags) {
      news.tags = parsedTags.tags;
    }

    if (parsedKeywords) {
      news.keywords = parsedKeywords.keywords;
    }

    if (description !== undefined) {
      news.description = cleanText(description);
    }

    if (content !== undefined) {
      news.content = content;
    }

    if (parsedTranslations) {
      news.translations = {
        ...(news.translations || {}),
        ...parsedTranslations.translations,
      };
    }

    // IMAGE

    if (req.file) {
      news.image = req.file.secure_url || req.file.path || news.image || "";
    }

    // STATE

    if (state !== undefined) {
      const stateValue = normalizeState(state);

      if (stateValue && !isValidState(stateValue)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid state.",
        });
      }

      news.state = stateValue;
    }

    // CITY + AREA

    if (
      req.body.city !== undefined ||
      req.body.district !== undefined
    ) {
      const { city } = readLocationFields(req.body);

      news.city = city;
      news.district = city;
    }

    if (
      req.body.area !== undefined ||
      req.body.location !== undefined
    ) {
      const { area } = readLocationFields(req.body);

      news.area = area;
      news.location = area;
    }

    // CATEGORY

    if (category !== undefined) {
      const categoryValue = normalizeCategory(category);

      if (categoryValue && !isValidCategory(categoryValue)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid category.",
        });
      }

      news.category = categoryValue;
    }

    if (isBreaking !== undefined) {
      news.isBreaking =
        isBreaking === true || isBreaking === "true";
    }

    // REGION

    const regionFromRequest = cleanText(region).toUpperCase();

    if (region !== undefined) {
      if (
        regionFromRequest &&
        !isValidRegion(regionFromRequest)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid region.",
        });
      }

      news.region = regionFromRequest;
    } else if (news.city) {
      const derivedRegion = getRegionByCity(news.city);

      if (derivedRegion) {
        news.region = derivedRegion;
      }
    }

    // STATUS CONTROLLED DIRECTLY

    const requestedStatus = cleanText(status).toUpperCase();

    if (requestedStatus === "PUBLISHED") {
      const publishError = validatePublishableNews(news);

      if (publishError) {
        return res.status(400).json({
          success: false,
          message: publishError,
        });
      }

      news.status = "PUBLISHED";
      news.approvedBy = req.user.id;
      news.approvedByModel = "SuperAdmin";
      news.rejectionReason = "";
    }

    if (requestedStatus === "DRAFT") {
      news.status = "DRAFT";
      news.approvedBy = null;
    }

    if (
      news.status === "PUBLISHED" &&
      requestedStatus !== "DRAFT"
    ) {
      const publishError = validatePublishableNews(news);

      if (publishError) {
        return res.status(400).json({
          success: false,
          message: publishError,
        });
      }
    }

    await news.save();

    return res.status(200).json({
      success: true,
      message:
        news.status === "PUBLISHED"
          ? "News updated and published successfully"
          : "News updated successfully",
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("UPDATE NEWS ERROR:", error);

    if (error?.code === 11000 && error?.keyPattern?.slug) {
      return res.status(409).json({
        success: false,
        message: "This slug is already in use. Please choose another slug.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update news",
      error: error.message,
    });
  }
};

// DELETE NEWS

export const deleteMyNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const { id } = req.params;

    const news = await News.findById(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    await News.findByIdAndDelete(id);

    const emailSent = await notifyNewsSubmitter(news, {
      subject: "News submission removed",
      message: "Your submitted news was removed by our editorial team.",
    });

    return res.status(200).json({
      success: true,
      message:
        emailSent === false
          ? "News deleted, but the submitter email notification could not be sent."
          : "News deleted successfully",
    });
  } catch (error) {
    console.error("DELETE NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete news",
      error: error.message,
    });
  }
};

// PUBLISH NEWS

export const approveNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const { id } = req.params;

    const news = await News.findById(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    const publishError = validatePublishableNews(news);

    if (publishError) {
      return res.status(400).json({
        success: false,
        message: publishError,
      });
    }

    news.status = "PUBLISHED";

    news.approvedBy = req.user.id;

    news.approvedByModel = "SuperAdmin";

    news.rejectionReason = "";

    await news.save();

    await news.populate("createdBy", "name email phone");

    await news.populate("approvedBy", "name email");

    await updateSubmissionNotificationAction(news, "APPROVED");

    const emailSent = await notifyNewsSubmitter(news, {
      subject: "Your news has been approved",
      message: "Your news has been approved and published on our website.",
    });

    await createSuperAdminNotification({
      title: "News Published",
      message: `"${news.title}" has been published.`,
      type: "News",
      relatedType: "News",
      relatedId: news._id,
      action: "APPROVED",
    });

    return res.status(200).json({
      success: true,
      message:
        emailSent === false
          ? "News published, but the submitter email notification could not be sent."
          : "News published successfully",
      emailSent,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("PUBLISH NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to publish news",
      error: error.message,
    });
  }
};

export const rejectNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const news = await News.findById(req.params.id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    if (news.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending news submissions can be rejected.",
      });
    }

    const requestedReason = cleanText(req.body?.reason);
    const rejectionReason =
      requestedReason.slice(0, 500) ||
      "This submission was not approved by our editorial team.";

    news.status = "REJECTED";
    news.rejectionReason = rejectionReason;
    await news.save();
    await updateSubmissionNotificationAction(news, "REJECTED");

    const emailSent = await notifyNewsSubmitter(news, {
      subject: "News submission update",
      message: `Your news was not approved for publication. Reason: ${rejectionReason}`,
    });

    return res.status(200).json({
      success: true,
      message:
        emailSent === false
          ? "News rejected, but the submitter email notification could not be sent."
          : "News rejected successfully.",
      emailSent,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("REJECT NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject news",
      error: error.message,
    });
  }
};

// UNPUBLISH NEWS (PUBLISHED -> DRAFT)

export const unpublishNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const { id } = req.params;

    const news = await News.findById(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    news.status = "DRAFT";

    await news.save();

    const emailSent = await notifyNewsSubmitter(news, {
      subject: "Your news is no longer published",
      message: "Your published news has been unpublished by our editorial team.",
    });

    return res.status(200).json({
      success: true,
      message:
        emailSent === false
          ? "News unpublished, but the submitter email notification could not be sent."
          : "News unpublished successfully",
      emailSent,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("UNPUBLISH NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unpublish news",
      error: error.message,
    });
  }
};

// GET PENDING NEWS

export const getPendingNews = async (req, res) => {
  try {
    if (denyIfNotSuperAdmin(req, res)) {
      return;
    }

    const news = await News.find({
      status: "PENDING",
    })
      .populate("createdBy", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: news.length,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("GET PENDING NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending news",
      error: error.message,
    });
  }
};

// GET FORM METADATA

export const getRegionsAndDistricts = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,

      states: STATES,

      categories: CATEGORIES,

      defaultState: "",

      regions: getAllRegions().map((region) => ({
        region,
        districts: getDistrictsByRegion(region),
      })),
    });
  } catch (error) {
    console.error("GET REGIONS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch regions",
      error: error.message,
    });
  }
};

// GET PUBLISHED NEWS

export const recordNewsView = async (req, res) => {
  try {
    const news = await News.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "PUBLISHED",
      },
      {
        $inc: { views: 1 },
      },
      {
        new: true,
        projection: { views: 1 },
      },
    );

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "Published news not found",
      });
    }

    return res.status(200).json({
      success: true,
      views: news.views,
    });
  } catch (error) {
    console.error("RECORD NEWS VIEW ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record news view",
    });
  }
};

export const getPublishedNews = async (req, res) => {
  try {
    // LEGACY direction= / region= PARAM

    const legacyRegion = cleanText(
      req.query.direction || req.query.region,
    ).toUpperCase();

    const query = {
      ...req.query,
    };

    if (
      ["NORTH", "SOUTH", "EAST", "WEST"].includes(
        legacyRegion,
      ) &&
      !cleanText(query.state)
    ) {
      query.state = "Uttar Pradesh";
      query.region = legacyRegion;
    }

    const filter = buildNewsFilter(query, {
      publishedOnly: true,
    });

    if (
      cleanText(query.region) &&
      ["NORTH", "SOUTH", "EAST", "WEST"].includes(
        cleanText(query.region).toUpperCase(),
      )
    ) {
      filter.region = cleanText(query.region).toUpperCase();
    }

    // PAGINATION

    const hasPagination =
      cleanText(req.query.page) !== "" ||
      cleanText(req.query.limit) !== "";

    const limit = Math.max(
      1,
      parseInt(req.query.limit, 10) || 20,
    );

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1,
    );

    const skip = (page - 1) * limit;

    // COUNT (pagination ke liye)

    let total = null;

    if (hasPagination) {
      total = await News.countDocuments(filter);
    }

    let mongoQuery = News.find(filter)
      .populate("createdBy", "name")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 });

    if (hasPagination) {
      mongoQuery = mongoQuery
        .skip(skip)
        .limit(limit);
    }

    const news = await mongoQuery;

    const totalPages =
      total === null
        ? null
        : Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      message: "Published news fetched successfully",

      count: news.length,

      news: serializeNews(news),

      // PAGINATION META

      page,

      limit,

      total,

      totalPages,

      hasMore:
        totalPages === null
          ? false
          : page < totalPages,

      // APPLIED FILTERS (frontend ke liye)

      filters: {
        category: normalizeCategory(query.category),
        state: normalizeState(query.state),
        search: cleanText(query.search),
      },
    });
  } catch (error) {
    console.error("GET PUBLISHED NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch published news",
      error: error.message,
    });
  }
};

export const findPublishedNewsByKey = async (rawKey) => {
  const key = cleanText(rawKey);

  if (!key) {
    return null;
  }

  const filter = mongoose.Types.ObjectId.isValid(key)
    ? {
        status: "PUBLISHED",
        $or: [{ _id: key }, { slug: key }],
      }
    : {
        status: "PUBLISHED",
        slug: key,
      };

  let news = await News.findOne(filter)
    .populate("createdBy", "name")
    .populate("approvedBy", "name");

  // Fallback for legacy published articles without a stored slug
  if (!news) {
    const candidates = await News.find({
      status: "PUBLISHED",
      $or: [{ slug: { $exists: false } }, { slug: "" }],
    })
      .populate("createdBy", "name")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 });

    news =
      candidates.find(
        (item) => createLegacyNewsSlug(item.title, item._id) === key
      ) || null;
  }

  return news;
};

export const getPublishedNewsById = async (req, res) => {
  try {
    const rawKey = cleanText(req.params.id);

    if (!rawKey) {
      return res.status(400).json({
        success: false,
        message: "News identifier is required.",
      });
    }

    const news = await findPublishedNewsByKey(rawKey);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "Published news not found",
      });
    }

    return res.status(200).json({
      success: true,
      news: serializeNews(news),
    });
  } catch (error) {
    console.error("GET PUBLISHED NEWS BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch published news",
    });
  }
};

// TOTAL NEWS

export const totalNews = async (req, res) => {
  try {
    const totalNewsCount = await News.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Total news fetched successfully",
      total_count: totalNewsCount.length,
      totalNewsCount: serializeNews(totalNewsCount),
    });
  } catch (error) {
    console.error("TOTAL NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to fetch total news",
    });
  }
};
