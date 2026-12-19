import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import brandLogo from "/images/News_tooth.jpeg";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

// API BASE URL

const API_BASE_URL = import.meta.env.VITE_API_URL;

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  // HANDLE INPUT CHANGE

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  // ALLOWED AUTH STORAGE KEYS

  const AUTH_KEYS = ["token", "user", "adminToken", "adminUser"];

  // CLEAR OLD LOGIN DATA

  const clearLoginData = () => {
    [localStorage, sessionStorage].forEach((storage) => {
      AUTH_KEYS.forEach((key) => storage.removeItem(key));
    });
  };

  // SAVE SUPER ADMIN LOGIN DATA

  const saveLoginData = (user, token) => {
    const storage = formData.remember
      ? localStorage
      : sessionStorage;

    clearLoginData();

    storage.setItem("token", token);
    storage.setItem("user", JSON.stringify(user));
    storage.setItem("adminToken", token);
    storage.setItem("adminUser", JSON.stringify(user));
  };

  // REDIRECT SUPER ADMIN

  const redirectUser = (user) => {
    const normalizedRole = user?.role
      ?.toLowerCase()
      .trim()
      .replace(/-/g, "_");

    if (normalizedRole !== "super_admin") {
      const message = "Access denied. Only Super Admin can access the dashboard.";
      setError(message);
      showErrorToast(message);
      return;
    }

    navigate("/admin/dashboard", {
      replace: true,
    });
  };

  // HANDLE SUPER ADMIN LOGIN

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.remember) {
      showErrorToast("Please check 'Remember me' to continue.");
      return;
    }

    setError("");
    setLoading(true);

    const loginData = {
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
    };

    try {
      const response = await axios.post(
        `${API_BASE_URL}/super-admin/login`,
        loginData
      );

      if (
        !response.data?.success ||
        !response.data?.token
      ) {
        throw new Error(
          response.data?.message ||
          "Invalid Super Admin login."
        );
      }

      const loggedInUser =
        response.data.user ||
        response.data.superAdmin ||
        null;

      const token = response.data.token;

      if (!loggedInUser) {
        throw new Error(
          "Login failed. Super Admin information is missing."
        );
      }

      const normalizedRole = loggedInUser.role
        ?.toLowerCase()
        .trim()
        .replace(/-/g, "_");

      if (normalizedRole !== "super_admin") {
        throw new Error(
          "Access denied. Only Super Admin can login here."
        );
      }

      saveLoginData(loggedInUser, token);
      showSuccessToast("Login successful.");
      redirectUser(loggedInUser);
    } catch (err) {
      console.error(
        "SUPER ADMIN LOGIN ERROR:",
        err.response?.data || err.message
      );

      const message = englishUiMessage(
        err.response?.data?.message || err.message,
        "Unable to log in. Please try again."
      );
      setError(message);
      showErrorToast(message, "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-50 px-4 py-8 sm:px-6">

      {/* BACKGROUND */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-105 w-105 rounded-full bg-accent-500/9 blur-3xl" />

        <div className="absolute -bottom-40 -right-40 h-105 w-105 rounded-full bg-navy-500/9 blur-3xl" />

        <div className="absolute right-[15%] top-[10%] h-24 w-24 rounded-full bg-accent-500/4 blur-2xl" />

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

      {/* FORM WRAPPER */}

      <div className="relative z-10 w-full max-w-110">

        {/* LOGIN CARD */}

        <div className="overflow-hidden rounded-[30px] border border-line bg-white shadow-[0_30px_90px_rgba(0,32,96,0.10)]">

          <div className="h-1.5 w-full bg-linear-to-r from-navy-900 via-navy-700 to-accent-600" />

          <div className="p-6 sm:p-9">

            {/* BRAND */}

            <div className="mb-9 text-center">

              <div className="relative mx-auto mb-4 flex h-16 w-full max-w-64 items-center justify-center rounded-2xl border border-line bg-white px-5 shadow-[0_10px_30px_rgba(0,32,96,0.10)]">

                <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-navy-500/10 via-transparent to-accent-500/10" />

                <img
                  src={brandLogo}
                  alt="News Tooth"
                  className="relative h-full w-full object-contain"
                />
              </div>

              <h1 className="text-2xl font-black tracking-tight text-ink-900">
                News Tooth
              </h1>

              <div className="mt-2 flex items-center justify-center gap-2">

                <span className="h-1.5 w-1.5 rounded-full bg-navy-800" />

                <p className="text-sm text-ink-500 ">
                  Admin Panel
                </p>

                <span className="h-1.5 w-1.5 rounded-full bg-accent-600" />

              </div>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* EMAIL */}

              <div>

                <label className="mb-2 block text-sm font-bold text-ink-700">
                  Email Address
                </label>

                <div className="group relative">

                  <Mail
                    size={18}
                    strokeWidth={2}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 transition-colors duration-200 group-focus-within:text-navy-700"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    disabled={loading}
                    className="h-13 w-full rounded-xl border border-line-strong bg-surface pl-11 pr-4 text-sm font-medium text-ink-900 outline-none transition-all duration-200 placeholder:text-gray-500 hover:border-line-strong focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                </div>
              </div>

              {/* PASSWORD */}

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label className="text-sm font-bold text-ink-700">
                    Password
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/forgot-password"
                      )
                    }
                    className="text-xs font-bold text-navy-800 transition hover:text-navy-900"
                  >
                    Forgot Password?
                  </button>

                </div>

                <div className="group relative">

                  <Lock
                    size={18}
                    strokeWidth={2}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 transition-colors duration-200 group-focus-within:text-navy-700"
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="h-13 w-full rounded-xl border border-line-strong bg-surface pl-11 pr-12 text-sm font-medium text-ink-900 outline-none transition-all duration-200 placeholder:text-gray-500 hover:border-line-strong focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      setShowPassword(
                        (prev) => !prev
                      )
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 transition hover:text-brand-700 disabled:opacity-60"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>
              </div>

              {/* ERROR */}

              {error && (
                <div className="rounded-xl border border-accent-100 bg-accent-50 px-4 py-3 text-sm font-medium text-accent-700">
                  {error}
                </div>
              )}

              {/* REMEMBER */}

              <div className="flex items-center justify-between pt-1">

                <label className="flex cursor-pointer items-center gap-2.5">

                  <input
                    type="checkbox"
                    name="remember"
                    checked={formData.remember}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-4 w-4 cursor-pointer rounded border-line-strong accent-navy-800"
                  />

                  <span className="text-sm font-medium text-ink-500">
                    Remember me
                  </span>

                </label>

                <div className="flex items-center gap-1.5">

                  <span className="h-1.5 w-1.5 rounded-full bg-accent-600" />

                  <span className="text-[11px] font-semibold text-brand-700">
                    Secure Login
                  </span>

                </div>

              </div>

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="group relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-navy-800 text-sm font-bold text-white shadow-[0_10px_25px_rgba(0,32,96,0.25)] transition-all duration-300 hover:bg-navy-900 hover:shadow-[0_14px_30px_rgba(0,32,96,0.32)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >

                {!loading && (
                  <>
                    <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                    <span className="relative">
                      Login
                    </span>

                    <ArrowRight
                      size={18}
                      className="relative transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}

                {loading && (
                  <div className="flex items-center gap-2">

                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                    <span>
                      Logging in...
                    </span>

                  </div>
                )}

              </button>

            </form>
          </div>
        </div>

        {/* FOOTER */}

        <div className="mt-4 text-center">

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

export default Login;