import mongoose from "mongoose";
import BreakingNews from "../models/BreakingNews.js";
import { getNewsFieldsWithoutHindiText } from "../utils/newsLanguage.js";
import {
  isValidCategory,
  isValidState,
  normalizeCategory,
  normalizeState,
} from "../utils/newsTaxonomy.js";
import {
  isValidNewsSlug,
  parseNewsKeywords,
  parseNewsTags,
} from "../utils/newsFields.js";

const hindiPublicationError =
  "प्रकाशित करने से पहले शीर्षक और पूरी खबर हिंदी में संपादित करें।";

const normalizeHeadlineTranslations = (translations) => {
  if (
    !translations ||
    typeof translations !== "object" ||
    Array.isArray(translations)
  ) {
    return null;
  }

  for (const language of ["en", "hi"]) {
    const languageValues = translations[language];

    if (
      languageValues !== undefined &&
      (!languageValues ||
        typeof languageValues !== "object" ||
        Array.isArray(languageValues) ||
        (languageValues.title !== undefined &&
          typeof languageValues.title !== "string"))
    ) {
      return null;
    }
  }

  return translations;
};

const parseTranslations = (translations) => {
  if (
    translations === undefined ||
    translations === null ||
    translations === ""
  ) {
    return {};
  }

  if (typeof translations !== "string") {
    return translations;
  }

  try {
    return JSON.parse(translations);
  } catch {
    return null;
  }
};

export const getBreakingNews = async (_req, res) => {
  try {
    const breakingNews = await BreakingNews.find({
      $or: [
        { status: "PUBLISHED" },
        { status: { $exists: false } },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("title description content image translations state city area category status createdAt slug tags keywords");

    return res.status(200).json({
      success: true,
      breakingNews,
    });
  } catch (error) {
    console.error("GET BREAKING NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch breaking news.",
    });
  }
};

export const getBreakingNewsById = async (req, res) => {
  try {
    const id = String(req.params.id || "");
    const identityFilter = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id }] }
      : { slug: id };
    const breakingNews = await BreakingNews.findOne({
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

    if (!breakingNews) {
      return res.status(404).json({
        success: false,
        message: "Breaking news not found.",
      });
    }

    return res.status(200).json({
      success: true,
      breakingNews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch breaking news.",
    });
  }
};

export const createBreakingNews = async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const content = String(req.body?.content || "").trim();
    const description =
      String(req.body?.description || "").trim() ||
      content.slice(0, 1200);
    const slug = String(req.body?.slug || "").trim();
    const parsedTags = parseNewsTags(req.body?.tags);
    const parsedKeywords = parseNewsKeywords(req.body?.keywords);
    const state = normalizeState(req.body?.state);
    const city = String(req.body?.city || "").trim();
    const area = String(req.body?.area || "").trim();
    const category = normalizeCategory(req.body?.category);
    const status = String(req.body?.status || "PUBLISHED").trim().toUpperCase();
    const image =
      String(req.file?.path || req.body?.image || "").trim();

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Breaking news title is required.",
      });
    }

    if (title.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Breaking news title cannot exceed 200 characters.",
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

    const translations = normalizeHeadlineTranslations(
      parseTranslations(req.body?.translations)
    );

    if (translations === null) {
      return res.status(400).json({
        success: false,
        message: "Breaking news translations must be a valid object.",
      });
    }

    const newsStatus = ["DRAFT", "PUBLISHED"].includes(status)
      ? status
      : "PUBLISHED";

    if (
      newsStatus === "PUBLISHED" &&
      (!slug || !isValidState(state) || !isValidCategory(category))
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid slug, state, and category are required to publish breaking news.",
      });
    }

    if (
      state &&
      !isValidState(state)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid state.",
      });
    }

    if (
      category &&
      !isValidCategory(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category.",
      });
    }

    if (
      newsStatus === "PUBLISHED" &&
      getNewsFieldsWithoutHindiText({
        title,
        description,
        content,
        translations,
      }).length
    ) {
      return res.status(400).json({
        success: false,
        message: hindiPublicationError,
      });
    }

    const breakingNews = await BreakingNews.create({
      title,
      description,
      content,
      ...(slug ? { slug } : {}),
      tags: parsedTags.tags,
      keywords: parsedKeywords.keywords,
      image,
      state,
      city,
      area,
      category,
      status: newsStatus,
      translations,
    });

    return res.status(201).json({
      success: true,
      message: "Breaking news headline created successfully.",
      breakingNews,
    });
  } catch (error) {
    console.error("CREATE BREAKING NEWS ERROR:", error);

    if (error?.code === 11000 && error?.keyPattern?.slug) {
      return res.status(409).json({
        success: false,
        message: "This slug is already in use. Please choose another slug.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create breaking news headline.",
    });
  }
};

export const updateBreakingNews = async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const content = String(req.body?.content || "").trim();
    const description =
      String(req.body?.description || "").trim() ||
      content.slice(0, 1200);
    const slug = String(req.body?.slug || "").trim();
    const parsedTags = parseNewsTags(req.body?.tags);
    const parsedKeywords =
      req.body?.keywords === undefined
        ? null
        : parseNewsKeywords(req.body.keywords);
    const state = normalizeState(req.body?.state);
    const city = String(req.body?.city || "").trim();
    const area = String(req.body?.area || "").trim();
    const category = normalizeCategory(req.body?.category);
    const status = String(req.body?.status || "").trim().toUpperCase();

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Breaking news title is required.",
      });
    }

    if (title.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Breaking news title cannot exceed 200 characters.",
      });
    }

    if (parsedTags.error) {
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

    if (slug && !isValidNewsSlug(slug)) {
      return res.status(400).json({
        success: false,
        message: "Slug must use lowercase letters, numbers, and hyphens only.",
      });
    }

    const translations = normalizeHeadlineTranslations(
      parseTranslations(req.body?.translations)
    );

    if (translations === null) {
      return res.status(400).json({
        success: false,
        message: "Breaking news translations must be a valid object.",
      });
    }

    const breakingNews = await BreakingNews.findById(req.params.id);

    if (!breakingNews) {
      return res.status(404).json({
        success: false,
        message: "Breaking news headline not found.",
      });
    }

    const updatedTranslations = {
      ...(breakingNews.translations || {}),
      ...translations,
    };
    const nextStatus = ["DRAFT", "PUBLISHED"].includes(status)
      ? status
      : breakingNews.status;

    if (
      nextStatus === "PUBLISHED" &&
      (!slug || !isValidState(state) || !isValidCategory(category))
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid slug, state, and category are required to publish breaking news.",
      });
    }

    if (state && !isValidState(state)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid state.",
      });
    }

    if (category && !isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category.",
      });
    }

    if (
      nextStatus === "PUBLISHED" &&
      getNewsFieldsWithoutHindiText({
        title,
        description,
        content,
        translations: updatedTranslations,
      }).length
    ) {
      return res.status(400).json({
        success: false,
        message: hindiPublicationError,
      });
    }

    breakingNews.title = title;
    breakingNews.description = description;
    breakingNews.content = content;
    breakingNews.slug = slug || undefined;
    breakingNews.tags = parsedTags.tags;
    if (parsedKeywords) {
      breakingNews.keywords = parsedKeywords.keywords;
    }
    breakingNews.state = state;
    breakingNews.city = city;
    breakingNews.area = area;
    breakingNews.category = category;
    if (["DRAFT", "PUBLISHED"].includes(status)) {
      breakingNews.status = status;
    }
    if (req.file?.path) {
      breakingNews.image = req.file.path;
    } else if (typeof req.body?.image === "string") {
      breakingNews.image = req.body.image.trim();
    }
    breakingNews.translations = {
      ...updatedTranslations,
    };
    await breakingNews.save();

    return res.status(200).json({
      success: true,
      message: "Breaking news headline updated successfully.",
      breakingNews,
    });
  } catch (error) {
    console.error("UPDATE BREAKING NEWS ERROR:", error);

    if (error?.code === 11000 && error?.keyPattern?.slug) {
      return res.status(409).json({
        success: false,
        message: "This slug is already in use. Please choose another slug.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update breaking news headline.",
    });
  }
};

export const deleteBreakingNews = async (req, res) => {
  try {
    const breakingNews = await BreakingNews.findByIdAndDelete(req.params.id);

    if (!breakingNews) {
      return res.status(404).json({
        success: false,
        message: "Breaking news headline not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Breaking news headline deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE BREAKING NEWS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete breaking news headline.",
    });
  }
};
