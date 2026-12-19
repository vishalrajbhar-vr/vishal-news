import SuperAdmin from "../models/SuperAdmin.js";
import SuperAdminNotification from "../models/SuperAdminNotification.js";
import News from "../models/news.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// CREATE SUPER ADMIN
export const createSuperAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // REQUIRED FIELDS VALIDATION

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // PASSWORD VALIDATION

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // CHECK EXISTING SUPER ADMIN

    const totalSuperAdmins = await SuperAdmin.countDocuments();

    if (totalSuperAdmins > 0) {
      return res.status(403).json({
        success: false,
        message:
          "Super Admin already exists. New Super Admin cannot be created.",
      });
    }

    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(password, 10);

    // CREATE SUPER ADMIN

    const superAdmin = await SuperAdmin.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "super_admin",
    });

    return res.status(201).json({
      success: true,
      message: "Super Admin created successfully",
      superAdmin: {
        id: superAdmin._id,
        name: superAdmin.name,
        email: superAdmin.email,
        role: superAdmin.role,
      },
    });
  } catch (error) {
    console.error("CREATE SUPER ADMIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// SUPER ADMIN LOGIN
export const loginSuperAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // REQUIRED FIELDS VALIDATION

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // FIND SUPER ADMIN

    const superAdmin = await SuperAdmin.findOne({
      email: email.toLowerCase(),
    });

    if (!superAdmin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // CHECK PASSWORD

    const isMatch = await bcrypt.compare(
      password,
      superAdmin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // GENERATE JWT TOKEN

    const token = jwt.sign(
      {
        id: superAdmin._id,
        role: "super_admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Super Admin login successful",
      token,
      user: {
        id: superAdmin._id,
        name: superAdmin.name,
        email: superAdmin.email,
        phone: superAdmin.phone || "",
        image: superAdmin.image || "",
        role: "super_admin",
        createdAt: superAdmin.createdAt,
      },
    });
  } catch (error) {
    console.error("SUPER ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// GET LOGGED-IN SUPER ADMIN PROFILE
export const getSuperAdminProfile = async (req, res) => {
  try {
    const adminId = req.user.id;

    const superAdmin = await SuperAdmin.findById(
      adminId
    ).select("-password");

    if (!superAdmin) {
      return res.status(404).json({
        success: false,
        message: "Super Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: superAdmin,
    });
  } catch (error) {
    console.error("GET SUPER ADMIN PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// UPDATE SUPER ADMIN PROFILE
export const updateSuperAdminProfile = async (req, res) => {
  try {
    const adminId = req.user.id;

    const { name, email, phone } = req.body;

    const updates = {};

    if (typeof name === "string" && name.trim()) {
      updates.name = name.trim();
    }

    if (typeof email === "string" && email.trim()) {
      const nextEmail = email.trim().toLowerCase();

      const emailTaken = await SuperAdmin.exists({
        email: nextEmail,
        _id: { $ne: adminId },
      });

      if (emailTaken) {
        return res.status(400).json({
          success: false,
          message: "Email is already in use",
        });
      }

      updates.email = nextEmail;
    }

    if (typeof phone === "string") {
      updates.phone = phone.trim();
    }

    if (req.file) {
      updates.image = req.file.path;
    }

    const superAdmin = await SuperAdmin.findByIdAndUpdate(
      adminId,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    if (!superAdmin) {
      return res.status(404).json({
        success: false,
        message: "Super Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: superAdmin,
    });
  } catch (error) {
    console.error("UPDATE SUPER ADMIN PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// SUPER ADMIN DASHBOARD STATS

export const getSuperAdminDashboardStats = async (
  req,
  res
) => {
  try {
    // NO OWNERSHIP FILTER

    // DATE RANGES

    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const startOfWeek = new Date(startOfToday);
    const day = startOfWeek.getDay();
    const diff = day === 0 ? 6 : day - 1;
    startOfWeek.setDate(startOfWeek.getDate() - diff);

    // NEWS COUNTS

    const totalNews = await News.countDocuments({});

    const publishedNews = await News.countDocuments({
      status: "PUBLISHED",
    });

    const draftNews = await News.countDocuments({
      status: "DRAFT",
    });

    const todayNews = await News.countDocuments({
      createdAt: { $gte: startOfToday },
    });

    const weekNews = await News.countDocuments({
      createdAt: { $gte: startOfWeek },
    });

    // NOTIFICATION COUNT

    const unreadNotifications =
      await SuperAdminNotification.countDocuments({
        isRead: false,
      });

    // RESPONSE

    return res.status(200).json({
      success: true,

      stats: {
        totalNews,
        publishedNews,
        draftNews,
        todayNews,
        weekNews,
        unreadNotifications,
      },
    });
  } catch (error) {
    console.error(
      "SUPER ADMIN DASHBOARD STATS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
      error: error.message,
    });
  }
};

// CHANGE SUPER ADMIN PASSWORD
export const changeSuperAdminPassword = async (req, res) => {
  try {
    const adminId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const admin = await SuperAdmin.findById(adminId);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Super Admin not found",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      admin.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    admin.password = hashedPassword;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });

  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
