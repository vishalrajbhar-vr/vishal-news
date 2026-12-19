import Ad from "../models/Add.js";

// SUPER ADMIN CHECK

const checkSuperAdmin = (req, res) => {
  if (!req.user || req.user.role !== "super_admin") {
    res.status(403).json({
      success: false,
      message: "Access denied. Super Admin only.",
    });

    return false;
  }

  return true;
};

// CREATE AD

export const createAd = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const { title, link } = req.body;

    // REQUIRED VALIDATION

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Ad image is required",
      });
    }

    // CLOUDINARY IMAGE URL

    const image = req.file.path;

    // CREATE AD AS DRAFT

    const ad = await Ad.create({
      title: title.trim(),
      image,
      link: link?.trim() || "",
      status: "DRAFT",
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Ad created successfully",
      ad,
    });
  } catch (error) {
    console.error("CREATE AD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create ad",
      error: error.message,
    });
  }
};

// GET ALL ADS

export const getAllAds = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const ads = await Ad.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      ads,
    });
  } catch (error) {
    console.error("GET ALL ADS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch ads",
      error: error.message,
    });
  }
};

// GET ALL PUBLISHED ADS

export const getPublishedAd = async (req, res) => {
  try {
    const ads = await Ad.find({
      status: "PUBLISHED",
    }).sort({
      publishedAt: -1,
    });

    return res.status(200).json({
      success: true,
      ads,
    });
  } catch (error) {
    console.error(
      "GET PUBLISHED ADS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch published ads",
      error: error.message,
    });
  }
};

// PUBLISH AD

export const publishAd = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const { id } = req.params;

    // CHECK SELECTED AD

    const ad = await Ad.findById(id);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: "Ad not found",
      });
    }

    // ALREADY PUBLISHED

    if (ad.status === "PUBLISHED") {
      return res.status(400).json({
        success: false,
        message: "This ad is already published.",
      });
    }

    // COUNT CURRENTLY PUBLISHED ADS

    const publishedAdsCount =
      await Ad.countDocuments({
        status: "PUBLISHED",
      });

    // MAXIMUM 4 ADS

    if (publishedAdsCount >= 4) {
      return res.status(400).json({
        success: false,
        message:
          "Maximum 4 advertisements can be published at the same time. Please unpublish or delete an existing advertisement first.",
      });
    }

    // PUBLISH SELECTED AD

    ad.status = "PUBLISHED";
    ad.publishedAt = new Date();

    await ad.save();

    return res.status(200).json({
      success: true,
      message: "Ad published successfully",
      ad,
    });
  } catch (error) {
    console.error("PUBLISH AD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to publish ad",
      error: error.message,
    });
  }
};

// UNPUBLISH AD

export const unpublishAd = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const { id } = req.params;

    // FIND AD

    const ad = await Ad.findById(id);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: "Ad not found",
      });
    }

    // CHECK STATUS

    if (ad.status !== "PUBLISHED") {
      return res.status(400).json({
        success: false,
        message: "This ad is not published.",
      });
    }

    // UNPUBLISH

    ad.status = "DRAFT";
    ad.publishedAt = null;

    await ad.save();

    return res.status(200).json({
      success: true,
      message: "Ad unpublished successfully",
      ad,
    });
  } catch (error) {
    console.error(
      "UNPUBLISH AD ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to unpublish ad",
      error: error.message,
    });
  }
};

// UPDATE AD

export const updateAd = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const { id } = req.params;
    const { title, link } = req.body;

    // REQUIRED TITLE

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    const updateData = {
      title: title.trim(),
      link: link?.trim() || "",
    };

    // IF NEW IMAGE UPLOADED

    if (req.file) {
      updateData.image = req.file.path;
    }

    const ad = await Ad.findByIdAndUpdate(
      id,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: "Ad not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ad updated successfully",
      ad,
    });
  } catch (error) {
    console.error("UPDATE AD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update ad",
      error: error.message,
    });
  }
};

// DELETE AD

export const deleteAd = async (req, res) => {
  try {
    if (!checkSuperAdmin(req, res)) return;

    const { id } = req.params;

    const ad = await Ad.findByIdAndDelete(id);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: "Ad not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ad deleted successfully",
    });
  } catch (error) {
    console.error("DELETE AD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete ad",
      error: error.message,
    });
  }
};