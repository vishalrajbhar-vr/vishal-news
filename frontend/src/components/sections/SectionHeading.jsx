import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";

// SECTION HEADING

export function SectionHeading({
  eyebrow,
  title,
  href,
  actionLabel,
  tone = "light",
  className = "",
}) {
  const { t } = useLanguage();

  const isDark = tone === "dark";

  return (
    <div
      className={`mb-6 flex items-end justify-between gap-5 border-b-2 pb-3 ${
        isDark
          ? "border-white/25"
          : "border-ink-950"
      } ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <span
            className={`eyebrow mb-1.5 block ${
              isDark
                ? "text-accent-500"
                : "text-accent-700"
            }`}
          >
            {eyebrow}
          </span>
        )}

        <h2
          className={`font-display text-xl font-bold leading-none sm:text-2xl lg:text-[26px] ${
            isDark
              ? "text-white"
              : "text-ink-950"
          }`}
        >
          {title}
        </h2>
      </div>

      {href && (
        <Link
          to={href}
          className={`flex shrink-0 items-center gap-1 pb-0.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors ${
            isDark
              ? "text-white/55 hover:text-white"
              : "text-ink-500 hover:text-accent-700"
          }`}
        >
          {actionLabel || t.viewAll}

          <ArrowUpRight size={14} />
        </Link>
      )}
    </div>
  );
}
