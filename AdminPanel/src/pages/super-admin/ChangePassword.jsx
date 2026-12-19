import React, { useState } from "react";
import axios from "axios";
import {
    LockKeyhole,
    Eye,
    EyeOff,
    Save,
    Loader2,
    ShieldCheck,
} from "lucide-react";
import RefreshButton from "./components/RefreshButton";
import { useLanguage } from "../../context/LanguageContext";
import { getAuthToken } from "../../utils/auth";
import {
    englishUiMessage,
    showErrorToast,
    showSuccessToast,
} from "../../utils/toast";

// PASSWORD INPUT COMPONENT

const PasswordInput = ({
    label,
    name,
    value,
    show,
    setShow,
    placeholder,
    handleChange,
    loading,
}) => {
    return (
        <div>
            <label className="mb-2 block text-sm font-bold text-ink-700">
                {label}
            </label>

            <div className="relative">
                {/* Lock Icon */}
                <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-700"
                />

                {/* Password Input */}
                <input
                    type={show ? "text" : "password"}
                    name={name}
                    value={value}
                    onChange={handleChange}
                    placeholder={placeholder}
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-line-strong bg-white py-3 pl-11 pr-12 text-sm font-medium text-ink-800 outline-none transition placeholder:text-gray-500 focus:border-navy-600 focus:ring-4 focus:ring-navy-50 disabled:cursor-not-allowed disabled:bg-surface-muted"
                />

                {/* Show / Hide Password */}
                <button
                    type="button"
                    onClick={() => setShow((prev) => !prev)}
                    disabled={loading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 transition hover:bg-surface hover:text-ink-700 disabled:cursor-not-allowed"
                >
                    {show ? (
                        <EyeOff size={18} />
                    ) : (
                        <Eye size={18} />
                    )}
                </button>
            </div>
        </div>
    );
};

// CHANGE PASSWORD

function ChangePassword() {
    const { t, tEnglish } = useLanguage();
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = () => {
        setRefreshing(true);
        window.location.reload();
    };

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const API_BASE_URL = import.meta.env.VITE_API_URL;

    // INPUT CHANGE

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // CHANGE PASSWORD

    const handleSubmit = async (e) => {
        e.preventDefault();

        // VALIDATE CURRENT PASSWORD

        if (!formData.currentPassword) {
            showErrorToast(t("Please enter your current password."));
            return;
        }

        // VALIDATE NEW PASSWORD

        if (!formData.newPassword) {
            showErrorToast(t("Please enter a new password."));
            return;
        }

        if (formData.newPassword.length < 6) {
            showErrorToast(t("New password must be at least 6 characters."));
            return;
        }

        // CONFIRM PASSWORD

        if (!formData.confirmPassword) {
            showErrorToast(t("Please confirm your new password."));
            return;
        }

        if (
            formData.newPassword !==
            formData.confirmPassword
        ) {
            showErrorToast(
                t("New password and confirm password do not match.")
            );
            return;
        }

        // GET TOKEN

        const token =
            getAuthToken()

        if (!token) {
            showErrorToast(
                t("Authentication token not found. Please login again.")
            );
            return;
        }

        try {
            setLoading(true);

            // API REQUEST

            const response = await axios.put(
                `${API_BASE_URL}/super-admin/change-password`,
                {
                    currentPassword:
                        formData.currentPassword,

                    newPassword:
                        formData.newPassword,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // SUCCESS

            if (response.data.success) {
                showSuccessToast(
                    response.data.message,
                    t("Password changed successfully.")
                );

                setFormData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });

                setShowCurrent(false);
                setShowNew(false);
                setShowConfirm(false);
            } else {
                showErrorToast(
                    englishUiMessage(
                        response.data.message,
                        t("Failed to change password.")
                    ),
                    t("Failed to change password.")
                );
            }
        } catch (error) {
            console.error(
                "CHANGE PASSWORD ERROR:",
                error.response?.data || error.message
            );

            showErrorToast(
                englishUiMessage(
                    error.response?.data?.message || error.message,
                    t("Failed to change password.")
                ),
                t("Failed to change password.")
            );
        } finally {
            setLoading(false);
        }
    };

    // UI

    return (
        <div className="min-h-screen">

            {/* HEADER */}

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-black tracking-tight text-ink-900 sm:text-3xl">
                        {tEnglish("Change Password")}
                    </h1>

                    <p className="mt-1 text-sm text-ink-500">
                        {t("Update your administrator account password.")}
                    </p>
                </div>

                <RefreshButton
                    onClick={handleRefresh}
                    refreshing={refreshing}
                    label={t("Refresh")}
                />

            </div>

            {/* CONTENT */}

            <div className="grid gap-5 lg:grid-cols-[1fr_320px]">

                {/* FORM CARD */}

                <div className="rounded-2xl border border-line bg-white">

                    {/* CARD HEADER */}

                    <div className="border-b border-line px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                                <LockKeyhole
                                    size={19}
                                    className="text-navy-700"
                                />
                            </div>

                            <div>
                                <h2 className="font-bold text-ink-900">
                                    {tEnglish("Update Password")}
                                </h2>

                                <p className="text-xs text-ink-500">
                                    {t("Enter your current and new password")}
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* FORM */}

                    <form onSubmit={handleSubmit}>

                        <div className="space-y-5 p-5 sm:p-6">

                            {/* CURRENT PASSWORD */}

                            <PasswordInput
                                label={t("Current Password")}
                                name="currentPassword"
                                value={formData.currentPassword}
                                show={showCurrent}
                                setShow={setShowCurrent}
                                placeholder={t("Enter current password")}
                                handleChange={handleChange}
                                loading={loading}
                            />

                            {/* NEW PASSWORD */}

                            <PasswordInput
                                label={t("New Password")}
                                name="newPassword"
                                value={formData.newPassword}
                                show={showNew}
                                setShow={setShowNew}
                                placeholder={t("Enter new password")}
                                handleChange={handleChange}
                                loading={loading}
                            />

                            {/* CONFIRM PASSWORD */}

                            <PasswordInput
                                label={t("Confirm New Password")}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                show={showConfirm}
                                setShow={setShowConfirm}
                                placeholder={t("Confirm new password")}
                                handleChange={handleChange}
                                loading={loading}
                            />

                            {/* PASSWORD RULE */}

                            <div className="rounded-xl border border-line bg-surface-muted p-4">

                                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">
                                    {t("Password Requirements")}
                                </p>

                                <ul className="space-y-1 text-xs text-ink-500">
                                    <li>
                                        • {t("Minimum 6 characters")}
                                    </li>

                                    <li>
                                        • {t("Use a strong and unique password")}
                                    </li>

                                    <li>
                                        • {t("Do not share your password with anyone")}
                                    </li>
                                </ul>

                            </div>

                        </div>

                        {/* FOOTER */}

                        <div className="flex justify-end border-t border-line bg-surface-muted px-5 py-4 sm:px-6">

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-200 transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />

                                        {t("Updating...")}
                                    </>
                                ) : (
                                    <>
                                        <Save size={17} />

                                        {t("Change Password")}
                                    </>
                                )}
                            </button>

                        </div>

                    </form>
                </div>

                {/* SECURITY CARD */}

                <div className="rounded-2xl border border-line bg-white">

                    {/* SECURITY HEADER */}

                    <div className="border-b border-line px-5 py-4">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                                <ShieldCheck
                                    size={19}
                                    className="text-accent-600"
                                />
                            </div>

                            <div>
                                <h3 className="font-bold text-ink-900">
                                    {tEnglish("Account Security")}
                                </h3>

                                <p className="text-xs text-ink-500">
                                    {t("Keep your account protected")}
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* SECURITY CONTENT */}

                    <div className="p-5">

                        <div className="rounded-xl border border-brand-100 bg-brand-50 p-4">

                            <div className="flex gap-3">

                                <ShieldCheck
                                    size={20}
                                    className="mt-0.5 shrink-0 text-navy-700"
                                />

                                <div>

                                    <h4 className="text-sm font-bold text-ink-900">
                                        {tEnglish("Secure your account")}
                                    </h4>

                                    <p className="mt-1 text-xs leading-5 text-ink-600">
                                        {t("Use a strong password and never share your administrator credentials with anyone.")}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
}

export default ChangePassword;