import mongoose from "mongoose";

const newsSchema = new mongoose.Schema(
  {
    // NEWS TITLE

    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      trim: true,
      index: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    keywords: {
      type: [String],
      default: [],
    },

    // NEWS DESCRIPTION

    description: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },

    // NEWS CONTENT

    content: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },

    translations: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },

    // CITY

    city: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },

    // AREA

    area: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },

    // LEGACY LOCATION

    location: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },

    // FEATURED IMAGE

    image: {
      type: String,
      default: "",
    },

    // REGION

    region: {
      type: String,
      required: false,
      default: "",
      enum: ["", "NORTH", "SOUTH", "EAST", "WEST"],
      trim: true,
    },

    // STATE

    state: {
      type: String,
      required: false,
      default: "",
      trim: true,
      index: true,
    },

    // LEGACY DISTRICT

    district: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },

    // CATEGORY

    category: {
      type: String,
      required: false,
      default: "",
      trim: true,
      index: true,
    },

    // NEWS STATUS

    status: {
      type: String,
      enum: [
        "DRAFT",
        "PENDING",
        "APPROVED",
        "VERIFIED",
        "REJECTED",
        "PUBLISHED",
      ],
      default: "DRAFT",
      index: true,
    },

    // REJECTION REASON

    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },

    // BREAKING NEWS

    isBreaking: {
      type: Boolean,
      default: false,
    },

    views: {
      type: Number,
      min: 0,
      default: 0,
    },

    // NEWS CREATOR / REPORTER

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "createdByModel",
    },

    createdByModel: {
      type: String,
      enum: ["Reporter", "SuperAdmin"],
      default: "SuperAdmin",
    },

    submittedByName: {
      type: String,
      default: "",
      trim: true,
    },

    submittedByEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },

    // NEWS APPROVER

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "approvedByModel",
      default: null,
    },

    approvedByModel: {
      type: String,
      enum: ["Admin", "SuperAdmin"],
      default: "SuperAdmin",
    },
  },
  {
    timestamps: true,
  }
);

// MODEL

const News =
  mongoose.models.News ||
  mongoose.model("News", newsSchema);

export default News;