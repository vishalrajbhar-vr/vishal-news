import mongoose from "mongoose";

const superAdminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      default: "super_admin",
    },

    // PASSWORD RESET

    // RESET OTP
    resetOtp: {
      type: String,
      default: null,
    },

    // OTP EXPIRY
    resetOtpExpiry: {
      type: Date,
      default: null,
    },

    // RESET SESSION TOKEN
    resetToken: {
      type: String,
      default: null,
    },

    // OTP VERIFIED FOR PASSWORD RESET
    resetVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const SuperAdmin = mongoose.model("SuperAdmin", superAdminSchema);

export default SuperAdmin;