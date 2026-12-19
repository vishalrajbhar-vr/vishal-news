import React, {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    Menu,
    Bell,
    ChevronDown,
    User,
    LockKeyhole,
    LogOut,
    Mail,
    Newspaper,
    ShieldAlert,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import brandLogo from "/images/News_tooth.jpeg";
import { useLanguage } from "../../../context/LanguageContext";
import { useSuperAdminAuth } from "../../../context/SuperAdminAuthContext";
import { clearAuthData } from "../../../utils/auth";
import {
    fetchNotificationStats,
    fetchNotifications,
    markAllNotificationsAsRead,
    markNotificationAsRead,
} from "../../../services/superAdminApi";
import { formatDateTime } from "../../../utils/dateTime";
import {
    showErrorToast,
    showSuccessToast,
} from "../../../utils/toast";

// NOTIFICATION ICON

const notificationIcon = (type) => {
    if (type === "Contact") return Mail;

    if (type === "News") return Newspaper;

    return ShieldAlert;
};

function SuperAdminHeader({ setSidebarOpen }) {
    const navigate = useNavigate();
    const { language, t, tEnglish } = useLanguage();
    const { superAdmin } = useSuperAdminAuth();

    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);

    const [notificationOpen, setNotificationOpen] =
        useState(false);
    const notificationRef = useRef(null);

    // PROFILE COMES FROM THE CONTEXT (DATABASE)

    const adminName = superAdmin?.name || "Super Admin";
    const adminImage = superAdmin?.image || "";

    // NOTIFICATIONS

    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);

    const loadNotifications = useCallback(async () => {
        try {
            const list = await fetchNotifications();

            setNotifications(list.slice(0, 6));
            setUnreadCount(
                list.filter((item) => !item.isRead).length
            );
        } catch (error) {
            console.error(
                "FETCH NOTIFICATIONS ERROR:",
                error
            );
        }
    }, []);

    useEffect(() => {
        loadNotifications();

        const interval = setInterval(loadNotifications, 30000);

        return () => clearInterval(interval);
    }, [loadNotifications]);

    // MARK ONE / ALL AS READ

    const handleMarkAsRead = async (id) => {
        try {
            const updated =
                await markNotificationAsRead(id);

            setNotifications((prev) =>
                prev.map((item) =>
                    item._id === id
                        ? { ...item, ...updated }
                        : item
                )
            );

            setUnreadCount((prev) => Math.max(prev - 1, 0));
            showSuccessToast("Notification marked as read.");
        } catch (error) {
            console.error(
                "MARK NOTIFICATION READ ERROR:",
                error
            );
            showErrorToast(error?.response?.data?.message || error?.message, "Unable to mark notification as read.");
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllNotificationsAsRead();

            setNotifications((prev) =>
                prev.map((item) => ({ ...item, isRead: true }))
            );

            setUnreadCount(0);
            showSuccessToast("All notifications marked as read.");
        } catch (error) {
            console.error(
                "MARK ALL READ ERROR:",
                error
            );
            showErrorToast(error?.response?.data?.message || error?.message, "Unable to mark notifications as read.");
        }
    };

    // CLICK OUTSIDE

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(
                    event.target
                )
            ) {
                setNotificationOpen(false);
            }
        };

        document.addEventListener(
            "mousedown",
            handleClickOutside
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
        };
    }, []);

    // NAVIGATION

    const handleNavigation = (path) => {
        setProfileOpen(false);
        setNotificationOpen(false);
        navigate(path);
    };

    // LOGOUT

    const handleLogout = () => {
        setProfileOpen(false);
        setNotificationOpen(false);

        clearAuthData();

        navigate("/");
    };

    return (
        <header className="sticky top-0 z-30 h-19.25 border-b border-line bg-white/95 backdrop-blur-xl">
            <div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">

                {/* LEFT */}

                <div className="flex items-center gap-3">

                    {/* Mobile Menu */}

                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink-500 transition-colors duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 lg:hidden"
                    >
                        <Menu size={21} />
                    </button>

                    {/* Page Brand */}

                    <div className="hidden sm:block">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
                            News Tooth
                        </p>

                        <h1 className="text-lg font-black tracking-tight text-ink-900">
                            {tEnglish("Super Admin Dashboard")}
                        </h1>
                    </div>
                </div>

                {/* RIGHT */}

                <div className="flex items-center gap-2 sm:gap-4">

                    {/* NOTIFICATION */}

                    <div
                        ref={notificationRef}
                        className="relative"
                    >
                        <button
                            onClick={() =>
                                setNotificationOpen(
                                    (prev) => !prev
                                )
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink-500 transition-colors duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                            <Bell size={19} />

                            {/* UNREAD COUNT */}

                            {unreadCount > 0 && (
                                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-brand-800 px-1 text-[9px] font-bold leading-none text-white shadow-sm">
                                    {unreadCount > 99
                                        ? "99+"
                                        : unreadCount}
                                </span>
                            )}
                        </button>

                        {/* DROPDOWN */}

                        {notificationOpen && (
                            <div className="fixed inset-x-4 top-22 z-40 w-auto overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:absolute lg:inset-x-auto lg:right-0 lg:top-13.5 lg:w-95">

                                {/* Dropdown Header */}

                                <div className="flex items-center justify-between border-b border-line bg-surface-muted px-4 py-3">
                                    <p className="text-sm font-bold text-ink-900">
                                        {t("Notifications")}
                                    </p>

                                    {unreadCount > 0 && (
                                        <button
                                            onClick={handleMarkAllAsRead}
                                            className="text-[11px] font-bold text-navy-700 transition hover:text-navy-900"
                                        >
                                            {t("Mark all read")}
                                        </button>
                                    )}
                                </div>

                                {/* List */}

                                <div className="max-h-85 overflow-y-auto">
                                    {notifications.length ===
                                    0 ? (
                                        <p className="px-4 py-8 text-center text-xs text-ink-400">
                                            {t(
                                                "No notifications yet"
                                            )}
                                        </p>
                                    ) : (
                                        notifications.map(
                                            (notification) => {
                                                const Icon =
                                                    notificationIcon(
                                                        notification.type
                                                    );

                                                return (
                                                    <button
                                                        key={
                                                            notification._id
                                                        }
                                                        onClick={() =>
                                                            handleMarkAsRead(
                                                                notification._id
                                                            )
                                                        }
                                                        className={`flex w-full gap-3 border-b border-line px-4 py-3 text-left transition last:border-b-0 hover:bg-accent-50/50 ${
                                                            notification.isRead
                                                                ? "opacity-60"
                                                                : "bg-white"
                                                        }`}
                                                    >
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                                                            <Icon
                                                                size={16}
                                                            />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <p className="flex items-center gap-2 text-xs font-bold text-ink-800">
                                                                <span className="truncate">
                                                                    {
                                                                        notification.title
                                                                    }
                                                                </span>

                                                                {!notification.isRead && (
                                                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-800" />
                                                                )}
                                                            </p>

                                                            <p className="mt-0.5 truncate text-[11px] text-ink-500">
                                                                {
                                                                    notification.message
                                                                }
                                                            </p>

                                                            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                                                                {
                                                                    formatDateTime(
                                                                        notification.createdAt,
                                                                        language
                                                                    )
                                                                }
                                                            </p>
                                                        </div>
                                                    </button>
                                                );
                                            }
                                        )
                                    )}
                                </div>

                                {/* Footer */}

                                <button
                                    onClick={() =>
                                        handleNavigation(
                                            "/admin/notifications"
                                        )
                                    }
                                    className="w-full border-t border-line py-3 text-xs font-bold text-navy-700 transition hover:bg-navy-50"
                                >
                                    {t("View all notifications")}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Divider */}

                    <div className="hidden h-8 w-px bg-line-strong sm:block" />

                    {/* PROFILE */}

                    <div
                        ref={profileRef}
                        className="relative"
                    >

                        {/* Profile Button */}

                        <button
                            onClick={() =>
                                setProfileOpen(
                                    (prev) => !prev
                                )
                            }
                            className="flex w-full items-center gap-2 rounded-xl border border-line bg-white px-2 py-1.5 transition-colors duration-200 hover:bg-surface-muted sm:gap-3 sm:px-2"
                        >

                            {/* Logo */}

                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-0.5 shadow-sm">
                                <img
                                    src={
                                        adminImage || brandLogo
                                    }
                                    alt={adminName}
                                    className="h-full w-full rounded-2xl object-contain"
                                />
                            </div>

                            {/* User Info */}

                            <div className="hidden text-left sm:block">

                                <p className="text-sm font-bold text-ink-800">
                                    {adminName}
                                </p>

                                <p className="text-[10px] font-semibold uppercase tracking-wider text-navy-600">
                                    {tEnglish("Administrator")}
                                </p>

                            </div>

                            <ChevronDown
                                size={16}
                                className={`hidden text-ink-400 transition-all duration-200 sm:block ${
                                    profileOpen
                                        ? "rotate-180 text-brand-700"
                                        : "group-hover:text-brand-700"
                                }`}
                            />
                        </button>

                        {/* DROPDOWN */}

                        {profileOpen && (
                            <div className="absolute right-0 top-14.5 w-60 overflow-hidden rounded-2xl border border-line bg-white shadow-card">

                                {/* Dropdown Header */}

                                <div className="border-b border-line bg-surface-muted px-4 py-3">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1 shadow-sm">
                                            <img
                                                src={
                                                    adminImage ||
                                                    brandLogo
                                                }
                                                alt={adminName}
                                                className="h-full w-full rounded-2xl object-cover"
                                            />
                                        </div>

                                        <div>
                                            <p className="text-sm font-bold text-ink-900">
                                                {adminName}
                                            </p>

                                            <p className="text-xs text-ink-500">
                                                {tEnglish("Administrator")}
                                            </p>
                                        </div>

                                    </div>

                                </div>

                                {/* Menu Items */}

                                <div className="p-2">

                                    {/* Profile */}

                                    <button
                                        onClick={() =>
                                            handleNavigation(
                                                "/admin/profile"
                                            )
                                        }
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
                                    >
                                        <User
                                            size={18}
                                            className="text-ink-400"
                                        />

                                        <span>
                                            {tEnglish("Profile")}
                                        </span>
                                    </button>
                               
                                    {/* Change Password */}

                                    <button
                                        onClick={() =>
                                            handleNavigation(
                                                "/admin/change-password"
                                            )
                                        }
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
                                    >
                                        <LockKeyhole
                                            size={18}
                                            className="text-ink-400"
                                        />

                                        <span>
                                            {tEnglish("Change Password")}
                                        </span>
                                    </button>

                                </div>

                                {/* Logout */}

                                <div className="border-t border-line p-2">

                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                                    >
                                        <LogOut size={18} />

                                        <span>
                                            {tEnglish("Logout")}
                                        </span>
                                    </button>

                                </div>

                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default SuperAdminHeader;