import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  House,
  Newspaper,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import {
  fetchNewsPage,
  fetchPublishedNews,
} from "../services/newsService";
import {
  getCategoryLabel,
  getStateLabel,
  buildNewsFilterUrl,
  normalizeCategory as normalizeCategorySlug,
  normalizeState as normalizeStateName,
} from "../constants/categories";
import {
  sortByRecency,
  uniqueById,
  buildCategoryCounts,
} from "../utils/newsDisplay";
import { getNewsKey } from "../utils/deduplicateNews";
import {
  SectionHeading,
} from "../components/sections/SectionHeading";
import {
  StoryRow,
  RailStory,
} from "../components/stories/StoryCards";
import { AdSlot } from "../components/ads/AdSlot";
import PopupAd from "../components/ads/PopupAd";
import {
  SectionsBrowse,
} from "../components/home/SectionsBrowse";
import usePublishedAds, {
  getAdId,
} from "../hooks/usePublishedAds";

// NEWS LISTING (/news)

const NEWS_PER_PAGE = 20;

function NewsListing() {
  const { language, t } = useLanguage();

  const location = useLocation();
  const navigate = useNavigate();
  const { category } = useParams();

  const [news, setNews] = useState([]);

  const [totalNewsCount, setTotalNewsCount] =
    useState(0);

  const [serverTotalPages, setServerTotalPages] =
    useState(1);

  const [loading, setLoading] = useState(true);

  const {
    ads,
    loading: adLoading,
    closeAd,
    shouldShowAd,
  } = usePublishedAds(2);

  const [sidebarAdDismissed, setSidebarAdDismissed] =
    useState(false);

  const [sideNews, setSideNews] = useState([]);

  // URL FILTERS

  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const selectedCategory =
    normalizeCategorySlug(
      category || searchParams.get("category")
    );

  const selectedState = normalizeStateName(
    searchParams.get("state")
  );

  const selectedSearch = (
    searchParams.get("search") || ""
  ).trim();

  const currentPage = Math.max(
    1,
    Number(searchParams.get("page")) || 1
  );

  // FETCH NEWS (server-side filter + pagination)

  useEffect(() => {
    let cancelled = false;

    const fetchNews = async () => {
      try {
        setLoading(true);

        const result = await fetchNewsPage({
          category: selectedCategory,
          state: selectedState,
          search: selectedSearch,
          page: currentPage,
          limit: NEWS_PER_PAGE,
        });

        if (cancelled) {
          return;
        }

        setNews(result.news);
        setTotalNewsCount(result.total);
        setServerTotalPages(result.totalPages);
      } catch (error) {
        console.error(
          "NewsListing fetch error:",
          error
        );

        if (!cancelled) {
          setNews([]);
          setTotalNewsCount(0);
          setServerTotalPages(1);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchNews();

    return () => {
      cancelled = true;
    };
  }, [
    selectedCategory,
    selectedState,
    selectedSearch,
    currentPage,
  ]);

  // SIDEBAR DATA

  useEffect(() => {
    let cancelled = false;

    const loadSidebar = async () => {
      try {
        const all =
          await fetchPublishedNews();

        if (cancelled) {
          return;
        }

        setSideNews(uniqueById(sortByRecency(all)));
      } catch (error) {
        console.error(
          "NewsListing sidebar error:",
          error
        );
      }
    };

    loadSidebar();

    return () => {
      cancelled = true;
    };
  }, []);

  // SAFETY FILTER (client guard)

  const filteredNews = useMemo(() => {
    let result = [...news];

    if (selectedCategory) {
      result = result.filter(
        (item) =>
          normalizeCategorySlug(
            item?.categoryId || item?.category
          ) === selectedCategory
      );
    }

    if (selectedState) {
      result = result.filter(
        (item) =>
          normalizeStateName(item?.state) ===
          selectedState
      );
    }

    return result;
  }, [news, selectedCategory, selectedState]);

  // PAGINATION

  const totalPages = Math.max(
    1,
    serverTotalPages
  );

  useEffect(() => {
    if (
      !loading &&
      currentPage > totalPages
    ) {
      navigate(
        buildNewsFilterUrl({
          category: selectedCategory,
          state: selectedState,
          search: selectedSearch,
          page: totalPages,
        }),
        { replace: true }
      );
    }
  }, [
    loading,
    currentPage,
    totalPages,
    selectedCategory,
    selectedState,
    selectedSearch,
    navigate,
  ]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    navigate(
      buildNewsFilterUrl({
        category: selectedCategory,
        state: selectedState,
        search: selectedSearch,
        page,
      })
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const getPageNumbers = () => {
    const pages = [];

    const maxVisiblePages = 5;

    let startPage = Math.max(
      1,
      currentPage - 2
    );

    let endPage = Math.min(
      totalPages,
      startPage + maxVisiblePages - 1
    );

    if (
      endPage - startPage + 1 <
      maxVisiblePages
    ) {
      startPage = Math.max(
        1,
        endPage - maxVisiblePages + 1
      );
    }

    for (
      let page = startPage;
      page <= endPage;
      page += 1
    ) {
      pages.push(page);
    }

    return pages;
  };

  // FILTER MODE + HEADING

  const isFiltered =
    Boolean(selectedCategory) ||
    Boolean(selectedState) ||
    Boolean(selectedSearch);

  const filterHeading =
    (selectedCategory &&
      getCategoryLabel(
        selectedCategory,
        language
      )) ||
    (selectedState &&
      getStateLabel(selectedState, language)) ||
    (selectedSearch
      ? `"${selectedSearch}"`
      : t.AllNews);

  const startIndex =
    (currentPage - 1) * NEWS_PER_PAGE;

  const endIndex =
    startIndex + NEWS_PER_PAGE;

  const currentPageNews = filteredNews;

  // Sidebar counts + rail
  const sideCounts = useMemo(
    () => buildCategoryCounts(sideNews),
    [sideNews]
  );

  const sideRail = useMemo(() => {
    const onPage = new Set(
      currentPageNews.map((item) =>
        getNewsKey(item)
      )
    );

    return sideNews
      .filter(
        (item) => !onPage.has(getNewsKey(item))
      )
      .slice(0, 6);
  }, [sideNews, currentPageNews]);

  const sidebarAd = ads[0];
  const popupAd = ads[1];

  // LOADING

  if (loading) {
    return (
      <div className="shell animate-pulse py-10">
        <div className="h-4 w-40 bg-surface-2" />

        <div className="mt-4 h-10 w-2/3 bg-surface-2" />

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="flex gap-5 border-b border-line pb-6"
              >
                <div className="aspect-[4/3] w-32 shrink-0 bg-surface-2 sm:w-48" />

                <div className="flex-1 space-y-3 py-1">
                  <div className="h-3 w-20 bg-surface-2" />

                  <div className="h-5 w-11/12 bg-surface-2" />

                  <div className="h-5 w-3/4 bg-surface-2" />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-4">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-4 w-full bg-surface-2"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // EMPTY

  if (!currentPageNews.length) {
    return (
      <div className="shell flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
        <Newspaper
          size={44}
          className="text-ink-300"
        />

        <h1 className="mt-5 font-display text-2xl font-bold text-ink-950">
          {isFiltered
            ? `${filterHeading} — ${t.noResultsTitle}`
            : t.noNewsAvailable}
        </h1>

        <p className="mt-3 max-w-md text-sm text-ink-500">
          {language === "hi"
            ? "फ़िल्टर बदलकर या सभी खबरें देखकर दोबारा कोशिश करें।"
            : "Try changing the filter or browse all news."}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={buildNewsFilterUrl({ page: 1 })}
            className="border-2 border-ink-950 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
          >
            {t.AllNews}
          </Link>

          <Link
            to="/"
            className="border border-line px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-600 transition-colors hover:border-ink-900 hover:text-ink-950"
          >
            {t.homeLabel}
          </Link>
        </div>
      </div>
    );
  }

  // RETURN

  return (
    <>

      <div className="border-b border-line bg-surface">
        <div className="shell py-3 lg:py-5">
          {/* Breadcrumb */}

          <nav className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-500">
            <Link
              to="/"
              className="flex items-center gap-1.5 transition-colors hover:text-accent-700"
            >
              <House size={13} />

              <span>{t.homeLabel}</span>
            </Link>

            <span className="text-ink-300">/</span>

            <span className="text-ink-900">
              {filterHeading}
            </span>
          </nav>

        </div>
      </div>

      <div className="shell grid gap-8 py-6 sm:py-8 lg:grid-cols-12 lg:py-10 xl:gap-12">
        {/* STREAM */}

        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <div className="border-t-2 border-line">
            {currentPageNews.map(
              (item, index) => (
                <div key={item?.id || item?._id || index}>
                  <StoryRow
                    item={item}
                    index={index}
                    showNumber
                  />
                </div>
              )
            )}
          </div>

          {/* PAGINATION */}

          {totalPages > 1 && (
            <div className="mt-10 border-t border-line pt-8">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    goToPage(currentPage - 1)
                  }
                  className={`flex h-9 items-center gap-1 border px-3 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors sm:h-10 sm:gap-1.5 sm:px-4 sm:tracking-[0.1em] ${
                    currentPage === 1
                      ? "cursor-not-allowed border-line text-ink-300"
                      : "border-ink-950 text-ink-950 hover:bg-ink-950 hover:text-white"
                  }`}
                >
                  <ChevronLeft size={14} />

                  {t.previous}
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() =>
                      goToPage(page)
                    }
                    className={`flex h-9 min-w-9 items-center justify-center border px-2.5 text-xs font-bold transition-colors sm:h-10 sm:min-w-10 sm:px-3 ${
                      currentPage === page
                        ? "border-navy-800 bg-navy-800 text-white"
                        : "border-line text-ink-700 hover:border-ink-900 hover:text-ink-950"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={
                    currentPage === totalPages
                  }
                  onClick={() =>
                    goToPage(currentPage + 1)
                  }
                  className={`flex h-9 items-center gap-1 border px-3 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors sm:h-10 sm:gap-1.5 sm:px-4 sm:tracking-[0.1em] ${
                    currentPage === totalPages
                      ? "cursor-not-allowed border-line text-ink-300"
                      : "border-ink-950 text-ink-950 hover:bg-ink-950 hover:text-white"
                  }`}
                >
                  {t.next}

                  <ChevronRight size={14} />
                </button>
              </div>

              <p className="mt-5 text-center text-[11.5px] uppercase tracking-[0.08em] text-ink-500">
                {t.showing} {startIndex + 1} -{" "}
                {Math.min(endIndex, totalNewsCount)}{" "}
                {t.of} {totalNewsCount}{" "}
                {t.newsCount}
              </p>
            </div>
          )}
        </div>

        {/* SIDEBAR */}

        <aside className="min-w-0 space-y-8 border-t border-line pt-8 lg:col-span-5 lg:border-t-0 lg:pt-0 xl:col-span-4 xl:space-y-9">

          <AdSlot
            ad={sidebarAd}
            loading={adLoading}
            shouldShow={
              !sidebarAdDismissed &&
              shouldShowAd(sidebarAd)
            }
            onClose={() => {
              closeAd(getAdId(sidebarAd));
              setSidebarAdDismissed(true);
            }}
            width="rail"
            className="[&_div]:w-full [&_div]:max-w-none"
          />

          {sideRail.length > 0 && (
            <div>
              <SectionHeading
                eyebrow={t.live}
                title={t.latestNews}
                href={buildNewsFilterUrl({
                  page: 1,
                })}
              />

              <div className="flex flex-col gap-4">
                {sideRail.map((item, index) => (
                  <RailStory
                    key={
                      item?.id ||
                      item?._id ||
                      `side-${index}`
                    }
                    item={item}
                    index={index}
                  />
                ))}
              </div>
            </div>
          )}

          <SectionsBrowse counts={sideCounts} />
        </aside>
      </div>

      <PopupAd
        ad={shouldShowAd(popupAd) ? popupAd : null}
        onClose={() => closeAd(getAdId(popupAd))}
      />
    </>
  );
}

export default NewsListing;
