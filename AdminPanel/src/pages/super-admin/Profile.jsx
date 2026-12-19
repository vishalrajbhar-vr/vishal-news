import React, { useEffect, useRef, useState } from "react";
import {
    User,
    Mail,
    Phone,
    ShieldCheck,
    CalendarDays,
    Edit3,
    CheckCircle2,
    LockKeyhole,
    X,
    Save,
    Camera,
} from "lucide-react";

import brandLogo from "/images/News_tooth.jpeg";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { useSuperAdminAuth } from "../../context/SuperAdminAuthContext";
import {
    fetchProfile,
    saveProfile,
} from "../../services/superAdminApi";
import RefreshButton from "./components/RefreshButton";
import {
    englishUiMessage,
    showErrorToast,
    showSuccessToast,
} from "../../utils/toast";
function Profile() {
    const { tEnglish: t } = useLanguage();
    const { applyProfile } = useSuperAdminAuth();
    const [editOpen, setEditOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const navigate = useNavigate();
    // PROFILE

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        role: "",
        image: "",
        createdAt: null,
    });

    const [editForm, setEditForm] = useState(profile);

    const fileInputRef = useRef(null);
    const modalRef = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);

    // MAP API PROFILE -> LOCAL PROFILE SHAPE

    const toProfileState = (adminData) => ({
        name: adminData?.name || "Super Admin",
        email: adminData?.email || "",
        phone: adminData?.phone || "",
        role: adminData?.role || "super_admin",
        image: adminData?.image || "",
        createdAt: adminData?.createdAt || null,
    });

    // GET LOGGED-IN SUPER ADMIN DATA

    const loadProfile = async () => {
        try {
            const adminData = await fetchProfile();
            const profileData = toProfileState(adminData);

            setProfile(profileData);
            setEditForm(profileData);

            applyProfile(adminData);
        } catch (error) {
            console.error(
                "GET SUPER ADMIN PROFILE ERROR:",
                error?.response?.data || error.message
            );
            showErrorToast(
                error?.response?.data?.message || error?.message,
                "Unable to load your profile."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // REFRESH

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadProfile();
        setRefreshing(false);
    };

    // OPEN EDIT

    const handleEditOpen = () => {
        setEditForm(profile);
        setEditOpen(true);
    };

    // CLOSE EDIT

    const handleEditClose = () => {
        setEditOpen(false);
        setEditForm(profile);
    };

    // INPUT CHANGE

    const handleChange = (e) => {
        const { name, value } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // IMAGE CHANGE

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showErrorToast("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showErrorToast("Image size should be less than 5 MB.");
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        setSelectedFile(file);

        setEditForm((prev) => ({
            ...prev,
            image: imageUrl,
        }));
    };

    // SAVE PROFILE

    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", editForm.name);
            formData.append("email", editForm.email);
            formData.append("phone", editForm.phone);

            if (selectedFile) {
                formData.append("image", selectedFile);
            }

            const adminData = await saveProfile(formData);
            const profileData = toProfileState(adminData);

            setProfile(profileData);
            setEditForm(profileData);
            setSelectedFile(null);
            setEditOpen(false);

            applyProfile(adminData);

            showSuccessToast("Profile updated successfully.");

        } catch (error) {
            console.error(
                "UPDATE SUPER ADMIN PROFILE ERROR:",
                error?.response?.data || error.message
            );

            showErrorToast(
                englishUiMessage(
                    error?.response?.data?.message || error?.message,
                    "Failed to save profile. Please try again."
                ),
                "Failed to save profile. Please try again."
            );

        } finally {
            setSaving(false);
        }
    };
    // CLICK OUTSIDE

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (
                editOpen &&
                modalRef.current &&
                !modalRef.current.contains(e.target)
            ) {
                setEditOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );
        };
    }, [editOpen]);

    // ESC CLOSE

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === "Escape") {
                setEditOpen(false);
            }
        };

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // LOADING

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="flex items-center gap-3">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent-600" />

                    <span className="text-sm font-semibold text-ink-500">
                        {t("Loading profile...")}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">

            {/* PAGE HEADER */}

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-black tracking-tight text-ink-900 sm:text-3xl">
                        {t("My Profile")}
                    </h1>

                    <p className="mt-1 text-sm text-ink-500">
                        {t("Manage your administrator account information.")}
                    </p>
                </div>

                <RefreshButton
                    onClick={handleRefresh}
                    refreshing={refreshing}
                    label={t("Refresh Profile")}
                />

            </div>

            {/* PROFILE CARD */}

            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">

                {/* COVER */}

                <div className="relative h-32 overflow-hidden bg-linear-to-r from-navy-900 via-navy-700 to-accent-600 sm:h-40">

                    <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/10" />

                    <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-white/10" />

                    <div className="absolute right-1/3 top-8 h-20 w-20 rounded-full border border-white/10" />

                </div>

                {/* PROFILE TOP */}

                <div className="px-5 sm:px-8">

                    <div className="relative -mt-12 flex flex-col gap-5 sm:-mt-14 lg:flex-row lg:items-end lg:justify-between">

                        {/* PROFILE IDENTITY */}

                        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-end">

                            {/* PROFILE IMAGE */}

                            <div className="relative h-28 w-28 shrink-0 rounded-2xl border-4 border-white bg-white shadow-xl sm:h-32 sm:w-32">

                                <div className="h-full w-full overflow-hidden rounded-xl bg-surface">

                                    <img
                                        src={profile.image || brandLogo}
                                        alt={profile.name}
                                        className="h-full w-full object-cover"
                                    />

                                </div>

                                {/* ONLINE DOT */}

                                <span className="absolute bottom-1 right-1 h-5 w-5 rounded-full border-4 border-white bg-brand-600" />

                            </div>

                            {/* NAME BOX */}

                            <div className="min-w-0 rounded-2xl bg-white px-1 pb-1 sm:px-0">

                                <h2 className="wrap-break-word text-xl font-black leading-tight text-ink-900 sm:text-2xl">
                                    {profile.name || t("Super Admin")}
                                </h2>

                                <div className="mt-2 flex flex-wrap items-center gap-2">

                                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                                        {t("Super Administrator")}
                                    </span>

                                    <span className="flex items-center gap-1 text-xs font-semibold text-brand-600">
                                        <CheckCircle2 size={14} />
                                        {t("Active")}
                                    </span>

                                </div>

                            </div>

                        </div>

                        {/* EDIT BUTTON */}

                        <div className="shrink-0 pb-1">

                            <button
                                type="button"
                                onClick={handleEditOpen}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-200 transition hover:bg-accent-700 hover:shadow-lg sm:w-auto"
                            >
                                <Edit3 size={17} />
                                {t("Edit Profile")}
                            </button>

                        </div>

                    </div>

                    {/* INFORMATION */}

                    <div className="mt-8 grid gap-5 pb-6 lg:grid-cols-[1fr_320px]">

                        {/* PERSONAL */}

                        <div className="rounded-2xl border border-line bg-white">

                            <div className="border-b border-line px-5 py-4">

                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                                        <User
                                            size={19}
                                            className="text-navy-700"
                                        />
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-ink-900">
                                            {t("Personal Information")}
                                        </h3>

                                        <p className="text-xs text-ink-500">
                                            {t("Basic account information")}
                                        </p>
                                    </div>

                                </div>

                            </div>

                            <div className="grid gap-4 p-5 sm:grid-cols-2">

                                {/* NAME */}

                                <div className="rounded-xl border border-line bg-surface-muted p-4">

                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                                        {t("Full Name")}
                                    </p>

                                    <div className="flex min-w-0 items-center gap-3">

                                        <User
                                            size={18}
                                            className="shrink-0 text-navy-700"
                                        />

                                        <span className="wrap-break-word text-sm font-semibold text-ink-800">
                                            {profile.name || "-"}
                                        </span>

                                    </div>

                                </div>

                                {/* EMAIL */}

                                <div className="rounded-xl border border-line bg-surface-muted p-4">

                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                                        {t("Email Address")}
                                    </p>

                                    <div className="flex min-w-0 items-center gap-3">

                                        <Mail
                                            size={18}
                                            className="shrink-0 text-navy-700"
                                        />

                                        <span className="min-w-0 truncate text-sm font-semibold text-ink-800">
                                            {profile.email || "-"}
                                        </span>

                                    </div>

                                </div>

                                {/* PHONE */}

                                <div className="rounded-xl border border-line bg-surface-muted p-4">

                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                                        {t("Phone Number")}
                                    </p>

                                    <div className="flex items-center gap-3">

                                        <Phone
                                            size={18}
                                            className="shrink-0 text-navy-700"
                                        />

                                        <span className="text-sm font-semibold text-ink-800">
                                            {profile.phone || "-"}
                                        </span>

                                    </div>

                                </div>

                                {/* ROLE */}

                                <div className="rounded-xl border border-line bg-surface-muted p-4">

                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                                        {t("Account Role")}
                                    </p>

                                    <div className="flex items-center gap-3">

                                        <ShieldCheck
                                            size={18}
                                            className="shrink-0 text-accent-600"
                                        />

                                        <span className="text-sm font-semibold text-ink-800">
                                            {profile.role === "super-admin" ||
                                            profile.role === "super_admin"
                                                ? t("Super Admin")
                                                : profile.role ||
                                                  t("Super Admin")}
                                        </span>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* ACCOUNT STATUS */}

                        <div className="rounded-2xl border border-line bg-white">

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
                                            {t("Account Status")}
                                        </h3>

                                        <p className="text-xs text-ink-500">
                                            {t("Account overview")}
                                        </p>
                                    </div>

                                </div>

                            </div>

                            <div className="space-y-3 p-5">

                                {/* STATUS */}

                                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-muted p-4">

                                    <div className="flex items-center gap-3">

                                        <CheckCircle2
                                            size={19}
                                            className="text-brand-600"
                                        />

                                        <span className="text-sm font-semibold text-ink-700">
                                            {t("Account Status")}
                                        </span>

                                    </div>

                                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-600">
                                        {t("Active")}
                                    </span>

                                </div>

                                {/* PASSWORD */}

                                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-muted p-4">

                                    <div className="flex items-center gap-3">

                                        <LockKeyhole
                                            size={19}
                                            className="text-navy-700"
                                        />

                                        <span className="text-sm font-semibold text-ink-700">
                                            {t("Password")}
                                        </span>

                                    </div>

                                    <span className="text-xs font-semibold text-ink-400">
                                        {t("Protected")}
                                    </span>

                                </div>

                                {/* MEMBER SINCE */}

                                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-muted p-4">

                                    <div className="flex items-center gap-3">

                                        <CalendarDays
                                            size={19}
                                            className="text-ink-500"
                                        />

                                        <span className="text-sm font-semibold text-ink-700">
                                            {t("Member Since")}
                                        </span>

                                    </div>

                                    <span className="text-xs font-bold text-ink-500">
                                        {profile.createdAt
                                            ? new Date(profile.createdAt).getFullYear()
                                            : "-"}
                                    </span>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* SECURITY NOTICE */}

                    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-start gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                                <LockKeyhole
                                    size={19}
                                    className="text-navy-700"
                                />
                            </div>

                            <div>
                                <h4 className="text-sm font-bold text-ink-900">
                                    {t("Keep your account secure")}
                                </h4>

                                <p className="mt-1 text-xs leading-5 text-ink-600">
                                    {t("Use a strong password and keep your administrator credentials secure.")}
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={() => navigate("/admin/change-password")}
                            className="w-fit shrink-0 rounded-lg border border-navy-600 px-4 py-2 text-xs font-bold text-navy-700">
                            {t("Change Password")}
                        </button>

                    </div>

                </div>

            </div>

            {/* EDIT PROFILE MODAL */}

            {editOpen && (
                <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

                    <div
                        ref={modalRef}
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                    >

                        {/* MODAL HEADER */}

                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4 sm:px-6">

                            <div>
                                <h2 className="text-lg font-black text-ink-900">
                                    {t("Edit Profile")}
                                </h2>

                                <p className="mt-0.5 text-xs text-ink-500">
                                    {t("Update your profile image and account information.")}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleEditClose}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 transition hover:bg-brand-50 hover:text-brand-700"
                            >
                                <X size={19} />
                            </button>

                        </div>

                        {/* FORM */}

                        <form onSubmit={handleSave}>

                            <div className="space-y-5 p-5 sm:p-6">

                                {/* PROFILE IMAGE */}

                                <div className="rounded-2xl border border-line bg-surface-muted p-5">

                                    <div className="flex flex-col items-center gap-4 sm:flex-row">

                                        {/* IMAGE */}

                                        <div className="relative h-24 w-24 shrink-0 rounded-2xl border-4 border-white bg-white shadow-lg">

                                            <div className="h-full w-full overflow-hidden rounded-xl bg-surface">

                                                <img
                                                    src={editForm.image || brandLogo}
                                                    alt={t("Profile preview")}
                                                    className="h-full w-full object-cover"
                                                />

                                            </div>

                                            {/* CAMERA BUTTON */}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                                className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-accent-600 text-white shadow-md transition hover:bg-accent-700"
                                                title={t("Change profile image")}
                                            >
                                                <Camera size={16} />
                                            </button>

                                        </div>

                                        {/* IMAGE TEXT */}

                                        <div className="text-center sm:text-left">

                                            <h3 className="text-sm font-bold text-ink-900">
                                                {t("Profile Image")}
                                            </h3>

                                            <p className="mt-1 text-xs leading-5 text-ink-500">
                                                {t("Upload a clear profile image.")}
                                                {t("JPG, PNG or WEBP up to 5MB.")}
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                                className="mt-2 text-xs font-bold text-accent-600 hover:underline"
                                            >
                                                {t("Change Image")}
                                            </button>

                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />

                                        </div>

                                    </div>

                                </div>

                                {/* NAME */}

                                <div>

                                    <label className="mb-2 block text-sm font-bold text-ink-700">
                                        {t("Full Name")}
                                    </label>

                                    <div className="relative">

                                        <User
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-700"
                                        />

                                        <input
                                            type="text"
                                            name="name"
                                            value={editForm.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-xl border border-line-strong py-3 pl-11 pr-4 text-sm font-medium text-ink-800 outline-none transition focus:border-navy-600 focus:ring-4 focus:ring-navy-50"
                                        />

                                    </div>

                                </div>

                                {/* EMAIL */}

                                <div>

                                    <label className="mb-2 block text-sm font-bold text-ink-700">
                                        {t("Email Address")}
                                    </label>

                                    <div className="relative">

                                        <Mail
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-700"
                                        />

                                        <input
                                            type="email"
                                            name="email"
                                            value={editForm.email}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-xl border border-line-strong py-3 pl-11 pr-4 text-sm font-medium text-ink-800 outline-none transition focus:border-navy-600 focus:ring-4 focus:ring-navy-50"
                                        />

                                    </div>

                                </div>

                                {/* PHONE */}

                                <div>

                                    <label className="mb-2 block text-sm font-bold text-ink-700">
                                        {t("Phone Number")}
                                    </label>

                                    <div className="relative">

                                        <Phone
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-700"
                                        />

                                        <input
                                            type="tel"
                                            name="phone"
                                            value={editForm.phone}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-xl border border-line-strong py-3 pl-11 pr-4 text-sm font-medium text-ink-800 outline-none transition focus:border-navy-600 focus:ring-4 focus:ring-navy-50"
                                        />

                                    </div>

                                </div>

                            </div>

                            {/* MODAL FOOTER */}

                            <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-line bg-surface-muted px-5 py-4 sm:flex-row sm:justify-end sm:px-6">

                                <button
                                    type="button"
                                    onClick={handleEditClose}
                                    className="rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-ink-600 transition hover:bg-surface"
                                >
                                    {t("Cancel")}
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-200 transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {saving ? (
                                        <>
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            {t("Saving...")}
                                        </>
                                    ) : (
                                        <>
                                            <Save size={17} />
                                            {t("Save Changes")}
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Profile;
