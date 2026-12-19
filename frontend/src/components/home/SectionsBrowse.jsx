import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import {
  buildNewsFilterUrl,
} from "../../constants/categories";

// SECTIONS BROWSE

export function SectionsBrowse({ counts = [] }) {
  const { language, t } = useLanguage();

  const visible = counts
    .filter((entry) => entry.count > 0)
    .slice(0, 10);

  if (!visible.length) {
    return null;
  }

  return (
    <section className="border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h3 className="eyebrow text-accent-700">
          {t.exploreSections}
        </h3>

        <span className="h-1.5 w-1.5 rounded-full bg-accent-600 live-dot" />
      </div>

      <ul className="mt-1">
        {visible.map((entry) => (
          <li key={entry.slug}>
            <Link
              to={buildNewsFilterUrl({
                category: entry.slug,
                page: 1,
              })}
              className="group flex items-center justify-between gap-3 border-b border-line py-3 last:border-0"
            >
              <span className="text-sm font-semibold text-ink-700 transition-colors group-hover:text-accent-700">
                {language === "hi"
                  ? entry.hi
                  : entry.name}
              </span>

              <span className="flex items-center gap-2">
                <span className="min-w-6 text-right text-[11px] font-bold tabular-nums text-ink-400">
                  {entry.count}
                </span>

                <ChevronRight
                  size={14}
                  className="text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-600"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        to={buildNewsFilterUrl({ page: 1 })}
        className="mt-4 flex items-center justify-center gap-2 border border-ink-950 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
      >
        {t.AllNews}

        <ChevronRight size={14} />
      </Link>
    </section>
  );
}
