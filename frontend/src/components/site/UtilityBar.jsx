import { Link } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext";

// TOP UTILITY BAR

function UtilityBar() {
  const { language, t } = useLanguage();

  const today = new Date().toLocaleDateString(
    language === "hi" ? "hi-IN" : "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const shortToday = new Date().toLocaleDateString(
    language === "hi" ? "hi-IN" : "en-IN",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
    }
  );

  return (
    <div className="w-full bg-ink-900 text-white/90">
      <div className="shell flex h-9 items-center justify-between gap-2 text-[11px] font-semibold sm:gap-4 sm:text-xs">
        {/* LEFT: DATE + LOCATION */}

        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate font-bold tracking-wide text-white sm:hidden">
            {shortToday}
          </span>

          <span className="hidden truncate font-bold tracking-wide text-white sm:block">
            {today}
          </span>

        </div>

        {/* RIGHT: LIVE + UTILITY LINKS */}

        <nav className="flex shrink-0 items-center gap-2 sm:gap-4">

          <span className="h-3 w-px bg-white/20" />

          <Link
            to="/about"
            className="whitespace-nowrap font-bold uppercase tracking-[0.12em] text-white transition-colors"
          >
            {t.about}
          </Link>

          <span className="h-3 w-px bg-white/20" />

          <Link
            to="/contact"
            className="whitespace-nowrap font-bold uppercase tracking-[0.12em] text-white transition-colors"
          >
            {t.contact}
          </Link>
        </nav>
      </div>
    </div>
  );
}

export default UtilityBar;
