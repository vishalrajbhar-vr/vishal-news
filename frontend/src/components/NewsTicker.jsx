import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { getBreakingNews } from "../services/newsService";
import { getTitle } from "../utils/newsDisplay";

// NEWS TICKER

const ITEM_WIDTH = 420;
const MAX_ITEMS = 10;

function NewsTicker() {
  const { language, t } = useLanguage();

  const [headlines, setHeadlines] = useState(
    []
  );

  useEffect(() => {
    let stopped = false;
    let requestInFlight = false;

    const load = async () => {
      if (requestInFlight) {
        return;
      }

      requestInFlight = true;

      try {
        const items = await getBreakingNews();

        if (!stopped) {
          setHeadlines(items.slice(0, MAX_ITEMS));
        }
      } catch (error) {
        console.error("GET BREAKING NEWS ERROR:", error);
      } finally {
        requestInFlight = false;
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        load();
      }
    };

    load();

    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", handleVisibility);
    const timer = setInterval(load, 15000);

    return () => {
      stopped = true;
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(timer);
    };
  }, []);

  const duration = useMemo(() => {
    const seconds = Math.max(
      30,
      Math.round(
        (headlines.length * ITEM_WIDTH) / 40
      )
    );

    return `${seconds}s`;
  }, [headlines.length]);

  const loopItems = headlines.length
    ? [...headlines, ...headlines]
    : [];

  return (
    <div className="sticky top-[var(--sticky-header-h)] z-30 w-full border-y border-ink-950/10 bg-surface">
      <div className="shell flex h-9 items-stretch gap-0 sm:h-11">
        {/* LABEL */}

        <div className="flex shrink-0 items-center gap-1.5 bg-ink-950 px-2 text-white sm:gap-2 sm:px-4">
          <Zap
            size={14}
            className="text-accent-500"
            fill="currentColor"
          />

          <span className="eyebrow whitespace-nowrap text-[10px] font-extrabold tracking-[0.08em] text-white sm:text-xs sm:tracking-[0.16em]">
            {t.breakingNews}
          </span>
        </div>

        {/* MARQUEE / EMPTY STATE */}

        <div className="relative min-w-0 flex-1 overflow-hidden">
          {loopItems.length ? (
            <>
              <div
                className="ticker-track absolute inset-y-0 flex items-center whitespace-nowrap"
                style={
                  {
                    "--ticker-duration":
                      duration,
                    width: "max-content",
                  }
                }
              >
                {loopItems.map((item, index) => (
                  <div
                    key={`${item?.id || item?._id || "t"}-${index}`}
                    className="flex items-center gap-2 pr-5 sm:gap-3 sm:pr-8"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600" />

                    {(() => {
                      const newsId = item?.id || item?._id;

                      const headline = (
                        <span className="text-xs font-extrabold text-ink-950 sm:text-sm md:text-base">
                          {getTitle(item, language, t.noTitle)}
                        </span>
                      );

                      return newsId ? (
                        <Link
                          to={`/news/${newsId}`}
                          className="transition-colors hover:text-accent-700"
                        >
                          {headline}
                        </Link>
                      ) : (
                        headline
                      );
                    })()}

                    <span className="h-3 w-px bg-line-strong" />
                  </div>
                ))}
              </div>

              {/* Soft edge fades */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-linear-to-r from-surface to-transparent sm:w-6" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-linear-to-l from-surface to-transparent sm:w-6" />
            </>
          ) : (
            <div className="flex h-full items-center">
              <span className="truncate px-3 text-xs font-semibold text-ink-700 sm:px-4 sm:text-sm">
                {t.noBreakingNews}
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default NewsTicker;
