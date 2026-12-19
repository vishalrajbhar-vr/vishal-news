import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Newspaper,
  FilePlus,
  ShieldCheck,
  Bell,
  LogOut,
  X,
  Crown,
  Megaphone,
  Zap,
} from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";
import { clearAuthData } from "../../../utils/auth";
import brandLogo from "/images/News_tooth.jpeg";

// SIDEBAR

function SuperAdminSidebar({ isOpen = false, setIsOpen }) {
  const navigate = useNavigate();
  const { tEnglish: t } = useLanguage();

  // MAIN MENU CLASS
  const mainMenuClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${isActive
      ? "bg-brand-800 text-white shadow-lg shadow-brand-200"
      : "text-ink-600 hover:bg-brand-50 hover:text-brand-700"
    }`;

  // CLOSE MOBILE MENU
  const closeMobileMenu = () => {
    setIsOpen?.(false);
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {isOpen && (
        <div
          onClick={() => setIsOpen?.(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-dvh w-70 flex-col overflow-hidden bg-white shadow-2xl transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
      >
        {/* BRAND */}
        <div className="relative overflow-hidden border-b border-navy-700 bg-linear-to-br from-navy-900 via-navy-800 to-accent-700 px-5 py-2.5">
          {/* Decorative Circles */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -left-10 h-28 w-28 rounded-full bg-white/10" />

          <div className="relative flex flex-col gap-2">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <img
                src={brandLogo}
                alt="News Tooth"
                className="h-12 w-48 max-w-full rounded-lg object-contain"
              />

              {/* Mobile Close */}
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close menu"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 text-white/80 transition-all duration-200 hover:bg-white/10 hover:text-white lg:hidden"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center gap-2 border-t border-white/25 pt-2">
              <Crown
                size={15}
                strokeWidth={2.2}
                className="shrink-0 text-amber-300"
              />
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                {t("Super Admin")}
              </p>
            </div>
          </div>
        </div>

        {/* MENU */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <nav className="space-y-2">
            {/* DASHBOARD */}
            <NavLink
              to="/admin/dashboard"
              onClick={closeMobileMenu}
              className={mainMenuClass}
            >
              <LayoutDashboard size={19} />
              <span>{t("Dashboard")}</span>
            </NavLink>

            {/* NEWS MANAGEMENT */}
            <NavLink
              to="/admin/news/manage"
              onClick={closeMobileMenu}
              className={mainMenuClass}
            >
              <Newspaper size={19} />
              <span>{t("News Management")}</span>
            </NavLink>

            {/* ADD NEWS */}
            <NavLink
              to="/admin/news/create"
              onClick={closeMobileMenu}
              className={mainMenuClass}
            >
              <FilePlus size={19} />
              <span>{t("Add News")}</span>
            </NavLink>

            <NavLink
              to="/admin/breaking-news"
              onClick={closeMobileMenu}
              className={mainMenuClass}
            >
              <Zap size={19} />
              <span>{t("Breaking News Management")}</span>
            </NavLink>

            {/* AD MANAGEMENT */}
            <NavLink
              to="/admin/ad-management"
              onClick={closeMobileMenu}
              className={mainMenuClass}
            >
              <Megaphone size={19} />
              <span>{t("Ads Management")}</span>
            </NavLink>

            {/* SYSTEM LABEL */}

            {/* SYSTEM LABEL */}
            <div className="px-2 pt-5 pb-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
                {t("System")}
              </p>
            </div>

            {/* NOTIFICATIONS */}
            <NavLink
              to="/admin/notifications"
              onClick={closeMobileMenu}
              className={mainMenuClass}
            >
              <Bell size={19} />
              <span>{t("Notifications")}</span>
            </NavLink>
          </nav>
        </div>

        {/* SUPER ADMIN INFO */}
        <div className="mx-4 mb-3 rounded-2xl border border-navy-100 bg-linear-to-r from-navy-50 to-accent-50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-700 text-white">
              <ShieldCheck size={18} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-ink-800">
                {t("Super Admin Access")}
              </p>

              <p className="text-[10px] text-ink-500">
                {t("Full system control")}
              </p>
            </div>
          </div>
        </div>

        {/* LOGOUT */}
        <div className="border-t border-line p-4">
          <button
            onClick={() => {
              clearAuthData();
              navigate("/login", { replace: true });
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-accent-600 transition hover:bg-accent-50 hover:shadow-sm"
          >
            <LogOut size={19} />
            <span>{t("Logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default SuperAdminSidebar;
