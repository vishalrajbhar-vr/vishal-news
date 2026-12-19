import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";

import cloudinary from "../config/cloudinary.js";

// CLOUDINARY MULTER STORAGE

const storage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    // PROFILE PHOTO

    if (file.fieldname === "profilePhoto") {
      return {
        folder: "reporters/profile-photos",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      };
    }

    // REPORTER ID PROOF

    if (file.fieldname === "reporterIdProof") {
      // PDF
      if (file.mimetype === "application/pdf") {
        return {
          folder: "reporters/id-proofs",
          resource_type: "raw",
          allowed_formats: ["pdf"],
        };
      }

      // IMAGE
      return {
        folder: "reporters/id-proofs",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      };
    }

    // DEFAULT

    return {
      folder: "reporters",
      resource_type: "image",
    };
  },
});

// FILE FILTER

const fileFilter = (req, file, cb) => {
  const allowedProfileTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  const allowedIdProofTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "application/pdf",
  ];

  // PROFILE PHOTO VALIDATION

  if (file.fieldname === "profilePhoto") {
    if (!allowedProfileTypes.includes(file.mimetype)) {
      return cb(new Error("Profile photo must be JPG, JPEG, PNG or WEBP"));
    }

    return cb(null, true);
  }

  // REPORTER ID PROOF VALIDATION

  if (file.fieldname === "reporterIdProof") {
    if (!allowedIdProofTypes.includes(file.mimetype)) {
      return cb(
        new Error("Reporter ID proof must be JPG, JPEG, PNG, WEBP or PDF"),
      );
    }

    return cb(null, true);
  }

  // REGIONAL ADMIN PROFILE IMAGE VALIDATION

  if (file.fieldname === "profileImage") {
    if (!allowedProfileTypes.includes(file.mimetype)) {
      return cb(
        new Error(
          "Regional Admin profile image must be JPG, JPEG, PNG or WEBP",
        ),
      );
    }

    return cb(null, true);
  }

  // SUPER ADMIN IMAGE VALIDATION

  if (file.fieldname === "image") {
    if (!allowedProfileTypes.includes(file.mimetype)) {
      return cb(new Error("Profile image must be JPG, JPEG, PNG or WEBP"));
    }

    return cb(null, true);
  }

  // AD IMAGE VALIDATION

  if (file.fieldname === "adImage") {
    if (!allowedProfileTypes.includes(file.mimetype)) {
      return cb(new Error("Ad image must be JPG, JPEG, PNG or WEBP"));
    }

    return cb(null, true);
  }

  // UNKNOWN FIELD

  return cb(new Error("Invalid upload field"));
};

// MULTER CONFIG

const reporterUpload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

// NEWS IMAGE STORAGE

const newsStorage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    return {
      folder: "news",
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    };
  },
});

// NEWS IMAGE FILTER

const newsFileFilter = (req, file, cb) => {
  const allowedNewsTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  if (!allowedNewsTypes.includes(file.mimetype)) {
    return cb(new Error("News image must be JPG, JPEG, PNG or WEBP"));
  }

  return cb(null, true);
};

// NEWS UPLOAD

const newsUpload = multer({
  storage: newsStorage,

  fileFilter: newsFileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// REGIONAL ADMIN PROFILE UPLOAD

const regionalAdminStorage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    return {
      folder: "regional-admin/profile",
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    };
  },
});

const regionalAdminUpload = multer({
  storage: regionalAdminStorage,
  fileFilter,
});

// SUPER ADMIN PROFILE UPLOAD

const superAdminStorage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    return {
      folder: "super-admin/profile",
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    };
  },
});

const superAdminUpload = multer({
  storage: superAdminStorage,
  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// AD IMAGE UPLOAD

const adStorage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    return {
      folder: "ads",
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    };
  },
});

const adUpload = multer({
  storage: adStorage,

  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// EXPORTS

export { superAdminUpload, newsUpload, regionalAdminUpload, adUpload };

export default reporterUpload;
