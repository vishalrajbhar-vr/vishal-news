import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import NewsSubmissionModal from "./NewsSubmissionModal";

// MASTHEAD (STICKY BRAND HEADER)

function Masthead() {
  const { language, t } = useLanguage();

  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [query, setQuery] = useState("");
  const [newsSubmissionOpen, setNewsSubmissionOpen] = useState(false);

  const rootRef = useRef(null);
  const closeNewsSubmission = useCallback(
    () => setNewsSubmissionOpen(false),
    []
  );

  useEffect(() => {
    const element = rootRef.current;

    if (!element) {
      return;
    }

    const publish = () => {
      document.documentElement.style.setProperty(
        "--masthead-h",
        `${element.offsetHeight}px`
      );
    };

    publish();

    const observer = new ResizeObserver(publish);

    observer.observe(element);

    return () => {
      observer.disconnect();

      document.documentElement.style.removeProperty(
        "--masthead-h"
      );
    };
  }, []);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const trimmed = query.trim();

    if (!trimmed) {
      return;
    }

    navigate(
      `/news?search=${encodeURIComponent(
        trimmed
      )}&page=1`
    );

    closeSearch();
  };

  const searchField = (
    <div className="relative w-full">
      <Search
        size={16}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
      />

      <input
        type="search"
        value={query}
        onChange={(event) =>
          setQuery(event.target.value)
        }
        placeholder={t.searchNews}
        aria-label={t.search}
        className="h-10 w-full border border-line bg-surface pl-10 pr-3 text-sm text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:border-ink-900 focus:bg-paper"
      />
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="sticky top-0 z-40 border-b border-line bg-paper"
    >
      <div className="shell flex items-center gap-2.5 py-2.5 sm:gap-4 sm:py-3.5 lg:py-4">
        {/* BRAND */}

        <Link
          to="/"
          className="group flex min-w-0 items-center gap-3"
        >
          <span className="flex h-9 w-36 shrink-0 items-center justify-center overflow-hidden min-[400px]:w-44 sm:h-12 sm:w-52 lg:h-14 lg:w-56">
            <img
              src="/images/News_tooth.jpeg"
              alt="News Tooth"
              className="h-full w-full object-contain"
            />
          </span>
        </Link>

        {/* ACTIONS */}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Desktop search */}

          <form
            onSubmit={handleSearch}
            className="hidden items-center md:flex"
          >
            <div className="w-56 lg:w-72">
              {searchField}
            </div>

            <button
              type="submit"
              className="flex h-10 w-10 items-center justify-center bg-ink-950 text-white transition-colors hover:bg-accent-600"
              aria-label={t.search}
            >
              <Search size={16} />
            </button>
          </form>

          <button
            type="button"
            onClick={() => setNewsSubmissionOpen(true)}
            aria-label={language === "hi" ? "समाचार भेजें" : "Submit news"}
            className="hidden h-10 items-center justify-center gap-1.5 rounded-sm bg-accent-600 px-2.5 text-xs font-bold text-white transition-colors hover:bg-accent-700 md:flex lg:px-3"
          >
            <Plus size={16} />
            <span className="hidden lg:inline">
              {language === "hi" ? "खबर भेजें" : "Add News"}
            </span>
          </button>

          {/* Mobile search toggle */}

          <button
            type="button"
            onClick={() =>
              setSearchOpen(
                (open) => !open
              )
            }
            className="flex h-10 w-10 items-center justify-center border border-line text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-950 md:hidden"
            aria-label={
              searchOpen
                ? t.closeSearch
                : t.search
            }
          >
            {searchOpen ? (
              <X size={17} />
            ) : (
              <Search size={17} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setNewsSubmissionOpen(true)}
            aria-label={language === "hi" ? "समाचार भेजें" : "Add News"}
            className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-sm bg-accent-600 px-2.5 text-xs font-bold text-white transition-colors hover:bg-accent-700 md:hidden"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">
              {language === "hi" ? "खबर भेजें" : "Add News"}
            </span>
          </button>

        </div>
      </div>

      {/* MOBILE SEARCH ROW */}

      {searchOpen && (
        <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
          <form
            onSubmit={handleSearch}
            className="flex items-stretch gap-2"
          >
            <div className="flex-1">
              {searchField}
            </div>

            <button
              type="submit"
              className="flex h-10 shrink-0 items-center gap-2 bg-ink-950 px-4 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-accent-600"
            >
              {t.search}
            </button>
          </form>
        </div>
      )}

      {newsSubmissionOpen && (
        <NewsSubmissionModal
          open={newsSubmissionOpen}
          onClose={closeNewsSubmission}
        />
      )}
    </div>
  );
}

export default Masthead;
