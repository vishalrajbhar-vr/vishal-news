import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Newspaper } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import {
  fetchPublishedNews,
} from "../services/newsService";
import usePublishedAds, {
  getAdId,
} from "../hooks/usePublishedAds";
import {
  CATEGORIES,
  buildNewsFilterUrl,
} from "../constants/categories";
import {
  sortByRecency,
  uniqueById,
  getCategorySlug,
  buildCategoryCounts,
} from "../utils/newsDisplay";
import {
  createSeenSet,
  takeUnseen,
  filterUnseen,
} from "../utils/deduplicateNews";
import {
  SectionHeading,
} from "../components/sections/SectionHeading";
import {
  HeroStory,
  SecondaryStory,
  StoryRow,
  LatestModule,
} from "../components/stories/StoryCards";
import { AdSlot } from "../components/ads/AdSlot";
import PopupAd from "../components/ads/PopupAd";
import {
  SectionsBrowse,
} from "../components/home/SectionsBrowse";
import {
  CategorySection,
} from "../components/home/CategorySection";
import { TopStories } from "../components/home/TopStories";
import {
  HomeSkeleton,
} from "../components/home/HomeSkeleton";

// HOME PAGE

const FEATURED_COUNT = 3;
const RAIL_COUNT = 4;
const STREAM_COUNT = 8;
const TRENDING_COUNT = 8;

const MAX_SECTIONS = 3;
const MIN_SECTION_ITEMS = 4;
const SECTION_ITEMS = 9;

const TOP_STORIES_COUNT = 8;

const SECTION_ORDER = [
  "national",
  "international",
  "politics",
  "business",
  "sports",
  "technology",
  "education",
  "health",
  "entertainment",
  "crime",
];

const SECTION_VARIANTS = [
  "lead",
  "list",
  "grid",
];

const sectionRank = (slug) => {
  const index = SECTION_ORDER.indexOf(slug);

  return index === -1
    ? SECTION_ORDER.length
    : index;
};

const getCategorySlugLabel = (
  slug,
  language
) => {
  const matched = CATEGORIES.find(
    (category) => category.slug === slug
  );

  if (!matched) {
    return slug;
  }

  return language === "hi"
    ? matched.hi
    : matched.name;
};

function HomePage() {
  const { language, t } = useLanguage();

  const todayLabel = new Date().toLocaleDateString(
    language === "hi" ? "hi-IN" : "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const [news, setNews] = useState([]);

  const [loading, setLoading] = useState(true);

  const {
    ads,
    loading: adLoading,
    closeAd,
    shouldShowAd,
  } = usePublishedAds(2);

  const [railAdDismissed, setRailAdDismissed] =
    useState(false);

  // FETCH (cached — ticker/nav ke saath share hoti hai)

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);

        const all = await fetchPublishedNews();

        if (cancelled) {
          return;
        }

        setNews(
          uniqueById(sortByRecency(all))
        );
      } catch (error) {
        console.error(
          "HomePage news error:",
          error
        );

        if (!cancelled) {
          setNews([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  // DERIVED DATA

  const counts = useMemo(
    () => buildCategoryCounts(news),
    [news]
  );

  // SECTION LAYOUT — priority allocation

  const {
    hero,
    restFeatured,
    railLatest,
    stream,
    trending,
    sections,
    topStories,
  } = useMemo(() => {
    const seen = createSeenSet();

    const [featuredHero, ...supporting] =
      takeUnseen(news, FEATURED_COUNT, seen);

    const rail = takeUnseen(
      news,
      RAIL_COUNT,
      seen
    );

    const latestStream = takeUnseen(
      news,
      STREAM_COUNT,
      seen
    );

    const trendingItems = takeUnseen(
      news,
      TRENDING_COUNT,
      seen
    );

    const groups = new Map();

    for (const item of news) {
      const slug = getCategorySlug(item);

      if (!slug) {
        continue;
      }

      if (!groups.has(slug)) {
        groups.set(slug, []);
      }

      groups.get(slug).push(item);
    }

    const ordered = [...groups.entries()].sort(
      ([slugA, itemsA], [slugB, itemsB]) => {
        const rankDifference =
          sectionRank(slugA) -
          sectionRank(slugB);

        if (rankDifference !== 0) {
          return rankDifference;
        }

        return itemsB.length - itemsA.length;
      }
    );

    const categorySections = [];

    for (const [slug, items] of ordered) {
      if (
        categorySections.length >= MAX_SECTIONS
      ) {
        break;
      }

      const remaining = filterUnseen(items, seen);

      if (remaining.length < MIN_SECTION_ITEMS) {
        continue;
      }

      categorySections.push({
        slug,
        label: getCategorySlugLabel(
          slug,
          language
        ),
        items: takeUnseen(
          remaining,
          SECTION_ITEMS,
          seen
        ),
      });
    }

    const top = takeUnseen(
      news,
      TOP_STORIES_COUNT,
      seen
    );

    return {
      hero: featuredHero,
      restFeatured: supporting,
      railLatest: rail,
      stream: latestStream,
      trending: trendingItems,
      sections: categorySections,
      topStories: top,
    };
  }, [news, language]);

  // LOADING

  if (loading) {
    return <HomeSkeleton />;
  }

  // EMPTY

  if (!news.length) {
    return (
      <div className="shell flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
        <Newspaper
          size={44}
          className="text-ink-300"
        />

        <h1 className="mt-5 font-display text-2xl font-bold text-ink-950">
          {t.noNewsAvailable}
        </h1>

        <Link
          to="/about"
          className="mt-5 border border-ink-950 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
        >
          {t.about}
        </Link>
      </div>
    );
  }

  // AD HELPERS — hook shuffled ads deta hai, isliye

  const railAd = ads[0];
  const popupAd = ads[1];

  // RETURN

  return (
    <>

      <section className="shell pb-4 pt-5 sm:pt-7 lg:pt-9">
        <div className="grid gap-8 lg:grid-cols-12 xl:gap-10">
          {/* Hero + supporting */}

          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <HeroStory
              item={hero}
              metaInCategoryRow
            />

            <div className="mt-7 grid grid-cols-1 gap-6 border-t border-line pt-7 sm:mt-8 sm:grid-cols-2 sm:gap-7 sm:pt-8">
              {restFeatured.map(
                (item, index) => (
                  <SecondaryStory
                    key={
                      item?.id ||
                      item?._id ||
                      `featured-${index}`
                    }
                    item={item}
                  />
                )
              )}
            </div>
          </div>

          {/* Rail: ad + latest module */}

          <aside className="min-w-0 lg:col-span-5 xl:col-span-4">
            <AdSlot
              ad={railAd}
              loading={adLoading}
              shouldShow={
                !railAdDismissed &&
                shouldShowAd(railAd)
              }
              onClose={() => {
                closeAd(getAdId(railAd));
                setRailAdDismissed(true);
              }}
              width="rail"
              className="[&_div]:w-full [&_div]:max-w-none"
            />

            <div className="mt-8">
              <SectionHeading
                eyebrow={t.live}
                title={t.latestNews}
                href={buildNewsFilterUrl({
                  page: 1,
                })}
              />

              <LatestModule items={railLatest} />
            </div>
          </aside>
        </div>
      </section>

      <section className="shell mt-10 sm:mt-12">
        <div className="grid gap-8 lg:grid-cols-12 xl:gap-12">
          {/* Stream */}

          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <SectionHeading
              eyebrow={todayLabel}
              title={t.latestNews}
              href={buildNewsFilterUrl({
                page: 1,
              })}
            />

            <div>
              {stream.map((item, index) => (
                <StoryRow
                  key={
                    item?.id ||
                    item?._id ||
                    `stream-${index}`
                  }
                  item={item}
                  index={index}
                  showNumber
                />
              ))}
            </div>

            <Link
              to={buildNewsFilterUrl({ page: 1 })}
              className="mt-7 flex w-full items-center justify-center gap-2 border-2 border-ink-950 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
            >
              {t.AllNews}

              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Sidebar: sections browse */}

          <aside className="min-w-0 lg:col-span-5 xl:col-span-4">
            <SectionsBrowse counts={counts} />
          </aside>
        </div>
      </section>

      <div className="shell">
        {sections.map((section, index) => (
          <CategorySection
            key={section.slug}
            slug={section.slug}
            label={section.label}
            items={section.items}
            variant={
              SECTION_VARIANTS[index] || "grid"
            }
          />
        ))}

        <TopStories items={topStories} />
      </div>

      <PopupAd
        ad={shouldShowAd(popupAd) ? popupAd : null}
        onClose={() => closeAd(getAdId(popupAd))}
      />
    </>
  );
}

export default HomePage;
