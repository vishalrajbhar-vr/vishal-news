import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "../models/SuperAdmin.js";
import generateOtp from "../utils/generateOtp.js";
import sendEmail from "../utils/sendEmail.js";

// AUTH CONTROLLER

// GET LOGGED-IN SUPER ADMIN DATA
export const getSuperAdminData = async (req, res) => {
  try {
    const adminId = req.user.id;

    const adminData = await SuperAdmin.findById(
      adminId,
    ).select("-password");

    if (!adminData) {
      return res.status(404).json({
        success: false,
        message: "Super Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: adminData,
    });
  } catch (error) {
    console.error("GET SUPER ADMIN DATA ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// FORGOT PASSWORD - SEND OTP

export const ForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await SuperAdmin.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Email is not registered",
      });
    }

    const otp = generateOtp();

    const otpExpiry = new Date(
      Date.now() + 10 * 60 * 1000
    );

    const resetToken = jwt.sign(
      {
        id: user._id,
        userType: "super_admin",
        purpose: "password-reset",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    user.resetOtp = otp;
    user.resetOtpExpiry = otpExpiry;
    user.resetToken = resetToken;

    await user.save();

    const subject = "Password Reset OTP";

    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Password Reset Request</h2>

        <p>Hello ${user.name},</p>

        <p>Your password reset OTP is:</p>

        <h1 style="letter-spacing: 8px; color: #dc2626;">
          ${otp}
        </h1>

        <p>This OTP will expire in 10 minutes.</p>

        <p>If you did not request this, please ignore this email.</p>
      </div>
    `;

    await sendEmail({
      to: user.email,
      subject,
      html,
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      resetToken,
      userType: "super_admin",
    });
  } catch (error) {
    console.log("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to send OTP",
    });
  }
};

// VERIFY RESET OTP

export const VerifyResetOtp = async (req, res) => {
  try {
    const { otp, resetToken } = req.body;

    if (!otp || !resetToken) {
      return res.status(400).json({
        success: false,
        message: "OTP and reset token are required",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        resetToken,
        process.env.JWT_SECRET
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          "Reset session expired. Please request OTP again.",
      });
    }

    if (decoded.purpose !== "password-reset") {
      return res.status(401).json({
        success: false,
        message: "Invalid reset token",
      });
    }

    if (decoded.userType !== "super_admin") {
      return res.status(400).json({
        success: false,
        message: "Invalid user type",
      });
    }

    const user = await SuperAdmin.findById(
      decoded.id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.resetToken !== resetToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid reset session",
      });
    }

    if (!user.resetOtp || !user.resetOtpExpiry) {
      return res.status(400).json({
        success: false,
        message: "Please request a new OTP",
      });
    }

    if (new Date() > new Date(user.resetOtpExpiry)) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    const enteredOtp = otp.toString().trim();

    if (user.resetOtp !== enteredOtp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    user.resetVerified = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      resetToken,
      userType: "super_admin",
    });
  } catch (error) {
    console.log("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to verify OTP",
    });
  }
};

// RESET / NEW PASSWORD

export const ResetPassword = async (req, res) => {
  try {
    const {
      newPassword,
      confirmPassword,
      resetToken,
    } = req.body;

    if (!newPassword || !confirmPassword || !resetToken) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        resetToken,
        process.env.JWT_SECRET
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          "Reset session expired. Please request OTP again.",
      });
    }

    if (decoded.purpose !== "password-reset") {
      return res.status(401).json({
        success: false,
        message: "Invalid reset token",
      });
    }

    if (decoded.userType !== "super_admin") {
      return res.status(400).json({
        success: false,
        message: "Invalid user type",
      });
    }

    const user = await SuperAdmin.findById(
      decoded.id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.resetToken !== resetToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid reset session",
      });
    }

    if (user.resetVerified !== true) {
      return res.status(403).json({
        success: false,
        message: "Please verify OTP first",
      });
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    user.password = hashedPassword;

    user.resetOtp = null;
    user.resetOtpExpiry = null;
    user.resetToken = null;
    user.resetVerified = false;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "super_admin password reset successfully",
    });
  } catch (error) {
    console.log("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to reset password",
    });
  }
};
