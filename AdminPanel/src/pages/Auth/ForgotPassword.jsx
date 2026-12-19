import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import brandLogo from "/images/News_tooth.jpeg";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

// API BASE URL
const API_BASE_URL = import.meta.env.VITE_API_URL;

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // SEND OTP

  const handleSendOtp = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email) {
      setError("Please enter your email address");
      showErrorToast("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/forgate-password`,
        {
          email: email.trim().toLowerCase(),
        }
      );

      if (response.data.success) {
        sessionStorage.setItem(
          "resetToken",
          response.data.resetToken
        );

        setOtpSent(true);

        const message = englishUiMessage(
          response.data.message,
          "OTP sent successfully to your email."
        );
        setSuccess(message);
        showSuccessToast(message, "OTP sent successfully to your email.");
      }
    } catch (error) {
      console.log("Forgot Password Error:", error);

      const message = englishUiMessage(
        error.response?.data?.message || error.message,
        "Unable to send OTP. Please try again."
      );
      setError(message);
      showErrorToast(message, "Unable to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!otp) {
      setError("Please enter the OTP");
      showErrorToast("Please enter the OTP.");
      return;
    }

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      showErrorToast("Please enter a valid 6-digit OTP.");
      return;
    }

    setVerifyLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/verifyotp`,
        {
          email: email.trim().toLowerCase(),
          otp,
          resetToken: sessionStorage.getItem("resetToken"),
        }
      );

      if (response.data.success) {
        sessionStorage.setItem(
          "resetToken",
          response.data.resetToken
        );

        sessionStorage.setItem(
          "resetEmail",
          email
        );

        showSuccessToast("OTP verified successfully.");
        navigate("/new-password");
      }
    } catch (error) {
      console.log("Verify OTP Error:", error);

      const message = englishUiMessage(
        error.response?.data?.message || error.message,
        "Invalid or expired OTP."
      );
      setError(message);
      showErrorToast(message, "Invalid or expired OTP.");
    } finally {
      setVerifyLoading(false);
    }
  };

  // RESEND OTP

  const handleResendOtp = async () => {
    setError("");
    setSuccess("");

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/forgate-password`,
        {
          email: email.trim().toLowerCase(),
        }
      );

      if (response.data.success) {
        sessionStorage.setItem(
          "resetToken",
          response.data.resetToken
        );

        const message = englishUiMessage(
          response.data.message,
          "OTP resent successfully."
        );
        setSuccess(message);
        showSuccessToast(message, "OTP resent successfully.");

        setOtp("");
      }
    } catch (error) {
      const message = englishUiMessage(
        error.response?.data?.message || error.message,
        "Unable to resend OTP."
      );
      setError(message);
      showErrorToast(message, "Unable to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-navy-50 px-4 py-8">

      <div className="w-full max-w-110">

        <div className="overflow-hidden rounded-[30px] border border-line bg-white shadow-[0_30px_90px_rgba(0,32,96,0.10)]">

          {/* TOP BORDER */}
          <div className="h-1.5 w-full bg-linear-to-r from-navy-900 via-navy-700 to-accent-600" />

          <div className="p-6 sm:p-9">

            {/* LOGO */}
            <div className="mb-8 text-center">

              <img
                src={brandLogo}
                alt="News Tooth"
                className="mx-auto mb-4 h-16 w-full max-w-64 rounded-xl border border-line bg-white px-4 py-2 object-contain"
              />

              <h1 className="text-2xl font-black text-ink-900">
                {otpSent ? "Verify OTP" : "Forgot Password?"}
              </h1>

              <p className="mt-2 text-sm text-ink-500">
                {otpSent
                  ? `Enter the 6-digit OTP sent to ${email}`
                  : "Enter your registered email address and we will send you an OTP."}
              </p>

            </div>

            {!otpSent ? (

              <form
                onSubmit={handleSendOtp}
                className="space-y-5"
              >

                {/* EMAIL */}

                <div>

                  <label className="mb-2 block text-sm font-bold text-ink-700">
                    Email Address
                  </label>

                  <div className="relative">

                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError("");
                      }}
                      placeholder="Enter your email"
                      required
                      className="h-13 w-full rounded-xl border border-line-strong bg-surface-muted pl-11 pr-4 text-sm outline-none transition focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10"
                    />

                  </div>

                </div>

                {/* ERROR */}

                {error && (
                  <div className="rounded-xl border border-accent-100 bg-accent-50 px-4 py-3 text-sm font-medium text-accent-700">
                    {error}
                  </div>
                )}

                {/* SEND OTP */}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-navy-800 text-sm font-bold text-white transition hover:bg-navy-900 disabled:cursor-not-allowed disabled:opacity-70"
                >

                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight size={18} />
                    </>
                  )}

                </button>

              </form>

            ) : (

              <form
                onSubmit={handleVerifyOtp}
                className="space-y-5"
              >

                {/* OTP */}

                <div>

                  <label className="mb-2 block text-sm font-bold text-ink-700">
                    Enter OTP
                  </label>

                  <div className="relative">

                    <ShieldCheck
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
                    />

                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => {
                        const value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6);

                        setOtp(value);
                        setError("");
                      }}
                      placeholder="Enter 6-digit OTP"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      className="h-13 w-full rounded-xl border border-line-strong bg-surface-muted pl-11 pr-4 text-center text-lg font-bold tracking-[8px] outline-none transition focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10"
                    />

                  </div>

                </div>

                {/* SUCCESS */}

                {success && (
                  <div className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-600">
                    {success}
                  </div>
                )}

                {/* ERROR */}

                {error && (
                  <div className="rounded-xl border border-accent-100 bg-accent-50 px-4 py-3 text-sm font-medium text-accent-700">
                    {error}
                  </div>
                )}

                {/* VERIFY BUTTON */}

                <button
                  type="submit"
                  disabled={verifyLoading}
                  className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-navy-800 text-sm font-bold text-white transition hover:bg-navy-900 disabled:cursor-not-allowed disabled:opacity-70"
                >

                  {verifyLoading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Verifying OTP...
                    </>
                  ) : (
                    <>
                      Verify OTP
                      <ArrowRight size={18} />
                    </>
                  )}

                </button>

                {/* RESEND */}

                <div className="text-center">

                  <span className="text-sm text-ink-500">
                    Didn't receive the OTP?{" "}
                  </span>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="text-sm font-bold text-navy-800 hover:text-navy-900 disabled:opacity-50"
                  >
                    {loading ? "Sending..." : "Resend OTP"}
                  </button>

                </div>

                {/* CHANGE EMAIL */}

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setError("");
                    setSuccess("");
                  }}
                  className="w-full text-sm font-semibold text-ink-500 hover:text-brand-700"
                >
                  Change Email
                </button>

              </form>

            )}

            {/* BACK TO LOGIN */}

            <button
              onClick={() => navigate("/")}
              className="mt-6 flex w-full items-center justify-center gap-2 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
            >
              <ArrowLeft size={16} />
              Back to Login
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ForgotPassword;