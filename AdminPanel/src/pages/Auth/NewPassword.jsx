import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import brandLogo from "/images/News_tooth.jpeg";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

// API BASE URL
const API_BASE_URL = import.meta.env.VITE_API_URL;

function NewPassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // HANDLE CHANGE

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // RESET PASSWORD API

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    // PASSWORD LENGTH VALIDATION
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      showErrorToast("Password must be at least 6 characters long.");
      return;
    }

    // PASSWORD MATCH VALIDATION
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      showErrorToast("Passwords do not match.");
      return;
    }

    // GET RESET TOKEN
    const resetToken = sessionStorage.getItem("resetToken");

    if (!resetToken) {
      setError("Reset session expired. Please request OTP again.");
      showErrorToast("Reset session expired. Please request OTP again.");

      setTimeout(() => {
        navigate("/forgot-password");
      }, 1500);

      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/auth/reset-pass`,
        {
          newPassword: formData.password,
          confirmPassword: formData.confirmPassword,
          resetToken: resetToken,
        }
      );

      if (response.data.success) {
        setSuccess(true);

        const successMessage = englishUiMessage(
          response.data.message,
          "Password reset successfully."
        );
        setMessage(successMessage);
        showSuccessToast(successMessage, "Password reset successfully.");

        // REMOVE RESET TOKEN
        sessionStorage.removeItem("resetToken");

        // CLEAR FORM
        setFormData({
          password: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      console.log(
        "Reset Password Error:",
        error.response?.data || error.message
      );

      const message = englishUiMessage(
        error.response?.data?.message || error.message,
        "Unable to reset password. Please try again."
      );
      setError(message);
      showErrorToast(message, "Unable to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-50 px-4 py-8 sm:px-6">

      {/* BACKGROUND */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-105 w-105 rounded-full bg-accent-500/[0.07] blur-3xl" />

        <div className="absolute -bottom-40 -right-40 h-105 w-105 rounded-full bg-navy-500/[0.07] blur-3xl" />

        <div className="absolute left-[7%] top-[20%] h-20 w-20 rounded-full border border-accent-200/50" />

        <div className="absolute bottom-[14%] right-[8%] h-28 w-28 rounded-full border border-navy-200/50" />

        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage:
              "linear-gradient(#002060 1px, transparent 1px), linear-gradient(90deg, #002060 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* WRAPPER */}

      <div className="relative z-10 w-full max-w-110">

        {/* CARD */}

        <div className="overflow-hidden rounded-[30px] border border-line bg-white shadow-[0_30px_90px_rgba(0,32,96,0.10)]">

          {/* TOP ACCENT */}

          <div className="h-1.5 w-full bg-linear-to-r from-navy-900 via-navy-700 to-accent-600" />

          <div className="p-6 sm:p-9">

            {/* LOGO + HEADING */}

            <div className="mb-8 text-center">

              <div className="relative mx-auto mb-4 flex h-16 w-full max-w-64 items-center justify-center rounded-2xl border border-line bg-white px-5 shadow-[0_10px_30px_rgba(0,32,96,0.10)]">

                <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-navy-500/10 via-transparent to-accent-500/10" />

                <img
                  src={brandLogo}
                  alt="News Tooth"
                  className="relative h-full w-full object-contain"
                />

              </div>

              {!success ? (
                <>
                  <h1 className="text-2xl font-black tracking-tight text-ink-900 sm:text-[26px]">
                    Create New Password
                  </h1>

                  <p className="mx-auto mt-2 max-w-80 text-xs leading-5 text-ink-400">
                    Create a strong password to secure your account.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-black tracking-tight text-ink-900 sm:text-[26px]">
                    Password Updated
                  </h1>

                  <p className="mx-auto mt-2 max-w-80 text-xs leading-5 text-ink-400">
                    Your account password has been successfully updated.
                  </p>
                </>
              )}

            </div>

            {/* SUCCESS MESSAGE */}

            {message && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3">

                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-600"
                />

                <p className="text-xs font-semibold leading-5 text-brand-700">
                  {message}
                </p>

              </div>
            )}

            {/* ERROR MESSAGE */}

            {error && (
              <div className="mb-5 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3">

                <p className="text-xs font-semibold leading-5 text-brand-700">
                  {error}
                </p>

              </div>
            )}

            {/* PASSWORD FORM */}

            {!success && (
              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* NEW PASSWORD */}

                <div>

                  <label className="mb-2 block text-sm font-bold text-ink-700">
                    New Password
                  </label>

                  <div className="group relative">

                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 transition group-focus-within:text-navy-700"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter new password"
                      required
                      disabled={loading}
                      className="h-13 w-full rounded-xl border border-line-strong bg-surface pl-11 pr-12 text-sm font-medium text-ink-900 outline-none transition-all duration-200 placeholder:text-gray-500 hover:border-line-strong focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 transition hover:text-brand-700"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                </div>

                {/* CONFIRM PASSWORD */}

                <div>

                  <label className="mb-2 block text-sm font-bold text-ink-700">
                    Confirm Password
                  </label>

                  <div className="group relative">

                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 transition group-focus-within:text-navy-700"
                    />

                    <input
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your new password"
                      required
                      disabled={loading}
                      className="h-13 w-full rounded-xl border border-line-strong bg-surface pl-11 pr-12 text-sm font-medium text-ink-900 outline-none transition-all duration-200 placeholder:text-gray-500 hover:border-line-strong focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 transition hover:text-brand-700"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                </div>

                {/* SUBMIT BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-navy-800 text-sm font-bold text-white shadow-[0_10px_25px_rgba(0,32,96,0.25)] transition-all duration-300 hover:bg-navy-900 hover:shadow-[0_14px_30px_rgba(0,32,96,0.32)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                >

                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                      Updating Password...

                    </>
                  ) : (
                    <>
                      Update Password

                      <ArrowRight
                        size={18}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />

                    </>
                  )}

                </button>

              </form>
            )}

            {/* SUCCESS STATE */}

            {success && (
              <div className="space-y-5">

                <div className="rounded-2xl border border-brand-100 bg-navy-50/70 p-5 text-center">

                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">

                    <CheckCircle2 size={30} />

                  </div>

                  <p className="text-sm font-bold text-brand-700">
                    Password Reset Successful
                  </p>

                  <p className="mt-1 text-xs leading-5 text-navy-600/70">
                    Your password has been updated. You can now sign in with your new password.
                  </p>

                </div>

                <button
                  onClick={() => navigate("/")}
                  className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-navy-800 text-sm font-bold text-white shadow-[0_10px_25px_rgba(0,32,96,0.25)] transition-all duration-300 hover:bg-navy-900"
                >

                  Back to Login

                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />

                </button>

              </div>
            )}

            {/* BACK */}

            {!success && (
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="mt-6 flex w-full items-center justify-center gap-2 text-sm font-semibold text-ink-400 transition hover:text-brand-700"
              >

                <ArrowLeft size={16} />

                Back to Forgot Password

              </button>
            )}

          </div>
        </div>

        {/* FOOTER */}

        <div className="mt-6 text-center">

          <button
            onClick={() => navigate("/")}
            className="text-xs font-semibold text-ink-400 transition hover:text-brand-700"
          >
            ← Back to Website
          </button>

          <div className="mx-auto mt-1 h-px w-10 bg-line" />

          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-400">
            © 2026 News Tooth
          </p>

        </div>

      </div>
    </div>
  );
}

export default NewPassword;