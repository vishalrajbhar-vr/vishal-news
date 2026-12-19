import {
  useEffect,
  useRef,
  useState,
} from "react";
import DOMPurify from "dompurify";
import {
  Link,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  House,
  Share2,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import {
  getNewsById,
  getLatestNews,
  recordNewsView,
} from "../services/newsService";
import usePublishedAds, {
  getAdId,
} from "../hooks/usePublishedAds";
import PopupAd from "../components/ads/PopupAd";
import {
  buildNewsFilterUrl,
} from "../constants/categories";
import {
  getCategoryLabel as getStoryCategory,
  getDescription,
  getText,
  getTitle,
  toShortDescription,
} from "../utils/newsDisplay";
import {
  SectionHeading,
} from "../components/sections/SectionHeading";
import {
  CompactStory,
  RailStory,
} from "../components/stories/StoryCards";
import {
  CategoryTag,
  StoryMeta,
} from "../components/stories/StoryCardParts";
import { AdSlot } from "../components/ads/AdSlot";

// NEWS DETAILS

const toParagraphs = (content) => {
  const text = String(content || "").trim();

  if (!text) {
    return [];
  }

  return text
    .split(/\n{2,}|\r\n\r\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
};

const RAIL_COUNT = 4;

function NewsDetails() {
  const { language, t } = useLanguage();

  const { id } = useParams();

  const [selectedNews, setSelectedNews] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [otherNews, setOtherNews] = useState([]);

  const [otherNewsLoading, setOtherNewsLoading] =
    useState(true);

  const viewedNewsId = useRef("");

  const {
    ads,
    loading: adLoading,
    closeAd,
    shouldShowAd,
  } = usePublishedAds(2);

  useEffect(() => {
    if (!selectedNews) {
      return undefined;
    }

    const previousTitle = document.title;
    const metaChanges = [];
    const title = getTitle(selectedNews, language, "News");
    const description = toShortDescription(
      getDescription(selectedNews, language) ||
      getText(selectedNews.content, language),
      160
    );
    const keywords = [
      ...(Array.isArray(selectedNews.keywords)
        ? selectedNews.keywords
        : []),
      ...(Array.isArray(selectedNews.tags)
        ? selectedNews.tags
        : []),
    ].join(", ");

    const setMetaContent = (attr, key, content) => {
      let element = document.head.querySelector(
        `meta[${attr}="${key}"]`
      );
      const created = !element;

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }

      metaChanges.push({
        element,
        created,
        previousContent: element.getAttribute("content"),
      });
      element.setAttribute("content", content);
    };

    const rawImageUrl = selectedNews.image
      ? selectedNews.image
      : `${window.location.origin}/images/News_tooth.jpeg`;
    const imageUrl = /^http:\/\/res\.cloudinary\.com\//i.test(rawImageUrl)
      ? rawImageUrl.replace(/^http:\/\//i, "https://")
      : rawImageUrl;
    const shareUrl = window.location.href;

    document.title = `${title} | News Tooth`;
    setMetaContent("name", "description", description);
    setMetaContent("name", "keywords", keywords);
    setMetaContent("property", "og:type", "article");
    setMetaContent("property", "og:title", title);
    setMetaContent("property", "og:description", description);
    setMetaContent("property", "og:image", imageUrl);
    setMetaContent("property", "og:url", shareUrl);
    setMetaContent("name", "twitter:card", "summary_large_image");
    setMetaContent("name", "twitter:title", title);
    setMetaContent("name", "twitter:description", description);
    setMetaContent("name", "twitter:image", imageUrl);

    return () => {
      document.title = previousTitle;

      for (const change of metaChanges) {
        if (change.created) {
          change.element.remove();
        } else if (change.previousContent === null) {
          change.element.removeAttribute("content");
        } else {
          change.element.setAttribute(
            "content",
            change.previousContent
          );
        }
      }
    };
  }, [language, selectedNews]);

  const [pageAdDismissed, setPageAdDismissed] =
    useState(false);

  // LOAD CURRENT NEWS

  useEffect(() => {
    let cancelled = false;

    const loadNews = async () => {
      if (!id) {
        setLoading(false);

        return;
      }

      try {
        setLoading(true);

        const item = await getNewsById(id);

        if (cancelled) {
          return;
        }

        setSelectedNews(item);

        if (
          item &&
          !item.isBreakingStandalone &&
          viewedNewsId.current !== id
        ) {
          viewedNewsId.current = id;

          recordNewsView(item.id || item._id || id)
            .then((views) => {
              if (!cancelled) {
                setSelectedNews((current) =>
                  current ? { ...current, views } : current
                );
              }
            })
            .catch((error) => {
              console.error(
                "News view count update error:",
                error
              );
            });
        }
      } catch (error) {
        console.error(
          "NewsDetails fetch error:",
          error
        );

        if (!cancelled) {
          setSelectedNews(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadNews();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // LOAD OTHER NEWS (7)

  useEffect(() => {
    let cancelled = false;

    const loadOtherNews = async () => {
      try {
        setOtherNewsLoading(true);

        const data = await getLatestNews(20);

        if (cancelled) {
          return;
        }

        const currentId = String(id || "");

        const validNews = (Array.isArray(data)
          ? data
          : []
        )
          .filter(
            (item) =>
              item &&
              (item.id || item._id || item.slug)
          )
          .filter((item) => {
            const itemId = String(
              item?.id ||
              item?._id ||
              item?.slug ||
              ""
            );

            const itemSlug = String(
              item?.slug || ""
            );

            return (
              itemId !== currentId &&
              itemSlug !== currentId
            );
          });

        setOtherNews(validNews.slice(0, 7));
      } catch (error) {
        console.error(
          "Other news fetch error:",
          error
        );

        if (!cancelled) {
          setOtherNews([]);
        }
      } finally {
        if (!cancelled) {
          setOtherNewsLoading(false);
        }
      }
    };

    loadOtherNews();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // RAIL vs RELATED — ek hi list ke do disjoint hisse.

  const railNews = otherNews.slice(0, RAIL_COUNT);

  const relatedNews = otherNews.slice(RAIL_COUNT);

  // AD SLOTS — ek page par ek hi fixed ad (top par).

  const pageAd = ads[0];
  const popupAd = ads[1];

  // LOADING

  if (loading) {
    return (
      <div className="shell animate-pulse py-12">
        <div className="mx-auto max-w-3xl">
          <div className="h-4 w-28 bg-surface-2" />

          <div className="mt-5 h-10 w-5/6 bg-surface-2" />

          <div className="mt-3 h-10 w-3/5 bg-surface-2" />

          <div className="mt-6 h-4 w-full bg-surface-2" />

          <div className="mt-8 aspect-video w-full bg-surface-2" />

          <div className="mt-8 space-y-3">
            {[0, 1, 2, 3, 4, 5].map((row) => (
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

  // NOT FOUND

  if (!selectedNews) {
    return (
      <div className="shell flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink-950">
          {t.newsNotFound}
        </h1>

        <p className="mt-3 max-w-md text-sm text-ink-500">
          {t.newsNotFoundDescription}
        </p>

        <Link
          to="/"
          className="mt-7 flex items-center gap-2 border-2 border-ink-950 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
        >
          <House size={14} />

          {t.homeLabel}
        </Link>
      </div>
    );
  }

  // CURRENT ARTICLE DATA

  const title = getTitle(
    selectedNews,
    language,
    t.untitledNews
  );

  const categoryLabel = getStoryCategory(
    selectedNews,
    language
  );

  const locationText = getText(
    selectedNews.state,
    language
  );

  const rawContent = getText(selectedNews.content, language).replace(
    /&nbsp;|\u00a0/gi,
    " "
  );

  const isHtmlContent = /<\/?[a-z][\s\S]*>/i.test(rawContent);

  const hasRichContent =
    isHtmlContent &&
    Boolean(
      rawContent
        .replace(/<[^>]+>/g, " ")
        .trim()
    );

  const sanitizedHtml = hasRichContent
    ? DOMPurify.sanitize(rawContent)
    : "";

  const paragraphs = isHtmlContent
    ? []
    : toParagraphs(rawContent);

  const categorySlug = String(
    selectedNews.categoryId || ""
  ).trim();

  // SHARE

  const handleShare = async () => {
    try {
      const publicSiteUrl = (
        import.meta.env.VITE_PUBLIC_SITE_URL ||
        window.location.origin
      ).replace(/\/+$/, "");

      const newsSlug = selectedNews.slug || id;

      const shareUrl = `${publicSiteUrl}/news/${encodeURIComponent(newsSlug)}`;

      if (navigator.share) {
        // केवल URL शेयर करो, title और text नहीं।
        await navigator.share({
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share error:", error);
      }
    }
  };


  // RETURN

  return (
    <>

      <div className="border-b border-line bg-surface">
        <div className="shell flex items-center justify-between gap-3 py-2.5 sm:gap-4 sm:py-3.5">
          <nav className="flex min-w-0 items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-500 sm:gap-2 sm:text-[11px] sm:tracking-[0.12em]">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-1.5 transition-colors hover:text-accent-700"
            >
              <House size={13} />

              <span>{t.homeLabel}</span>
            </Link>

            {categorySlug && (
              <>
                <span className="text-ink-300">
                  /
                </span>

                <Link
                  to={buildNewsFilterUrl({
                    category: categorySlug,
                    page: 1,
                  })}
                  className="truncate transition-colors hover:text-accent-700"
                >
                  {categoryLabel}
                </Link>
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="flex shrink-0 items-center gap-1.5 border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-widest text-ink-700 transition-colors hover:border-ink-950 hover:bg-ink-950 hover:text-white sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[11px]"
          >
            <Share2 size={14} />

            {t.share}
          </button>
        </div>
      </div>

      {!pageAdDismissed &&
        pageAd &&
        shouldShowAd(pageAd) && (
          <div className="border-b border-line bg-paper py-4 sm:py-6">
            <div className="shell">
              <AdSlot
                ad={pageAd}
                loading={adLoading}
                shouldShow={shouldShowAd(pageAd)}
                onClose={() => {
                  closeAd(getAdId(pageAd));
                  setPageAdDismissed(true);
                }}
              />
            </div>
          </div>
        )}

      <article className="shell pb-4 pt-2 sm:pt-5 lg:pt-5">
        <div className="mx-auto max-w-205">
          {/* Category + breaking */}

          <div className="flex flex-wrap items-center gap-3">
            {selectedNews.isBreaking && (
              <span className="eyebrow bg-accent-600 px-2 py-1 text-white">
                {t.breakingNews}
              </span>
            )}
          </div>

          {/* Headline */}

          <h1
            className={`mt-2 font-display text-[24px] font-bold wrap-break-word text-ink-950 sm:mt-2 sm:text-[28px] lg:text-[32px] ${language === "hi" ? "leading-[1.2] sm:leading-[1.2]" : "leading-[1] sm:leading-[1]"
              }`}
          >
            {title}
          </h1>

        </div>

        {/* Lead image */}

        <div className="mx-auto mt-5 max-w-275 sm:mt-7 lg:mt-8">
          <div className="relative aspect-16/10 w-full overflow-hidden rounded-sm bg-surface-2 sm:aspect-video lg:max-h-[540px]">
            <img
              src={
                selectedNews.image ||
                "/images/News_tooth.jpeg"
              }
              alt={title}
              loading="eager"
              decoding="async"
              className={`h-full w-full ${selectedNews.image
                ? "object-contain object-center"
                : "object-contain bg-surface p-6 sm:p-10"
                }`}
              onError={(event) => {
                if (event.currentTarget.dataset.fallbackApplied) {
                  event.currentTarget.style.display = "none";
                  return;
                }
                event.currentTarget.dataset.fallbackApplied = "1";
                event.currentTarget.src = "/images/News_tooth.jpeg";
                event.currentTarget.className =
                  "h-full w-full object-contain bg-surface p-6 sm:p-10";
              }}
            />
          </div>
        </div>

        {/* Article details */}

        <div className="mx-auto mt-0 flex max-w-275 flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-3">
          <CategoryTag item={selectedNews} />
          <StoryMeta
            item={selectedNews}
            locationOverride={locationText}
            className="sm:ml-auto"
          />
        </div>

        {/* Body + side rail */}

        <div className="mx-auto mt-7 grid max-w-275 gap-8 sm:mt-9 lg:grid-cols-12 xl:gap-12">
          {/* BODY */}

          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <div className="article-body w-full max-w-[68ch]">
              {hasRichContent ? (
                <div
                  className="news-content"
                  dangerouslySetInnerHTML={{
                    __html: sanitizedHtml,
                  }}
                />
              ) : paragraphs.length ? (
                paragraphs.map(
                  (paragraph, index) => (
                    <p
                      key={`para-${index}`}
                      className={
                        index === 0
                          ? "first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-[48px] first-letter:font-black first-letter:leading-[0.82] first-letter:text-accent-700 sm:first-letter:text-[56px] text-black"
                          : ""
                      }
                    >
                      {paragraph}
                    </p>
                  )
                )
              ) : (
                <p className="italic text-ink-400">
                  {t.noNewsAvailable}
                </p>
              )}
            </div>
          </div>

          {/* SIDE RAIL */}

          <aside className="min-w-0 border-t border-line pt-8 lg:col-span-5 lg:border-t-0 lg:pt-0 xl:col-span-4">
            <div className="lg:sticky lg:top-(--sticky-header-h,129px)">
              {/* Latest in rail */}

              <SectionHeading
                eyebrow={t.live}
                title={t.latestNews}
                href={buildNewsFilterUrl({
                  page: 1,
                })}
              />

              <div className="flex flex-col gap-4">
                {railNews.map((item, index) => (
                  <RailStory
                    key={
                      item?.id ||
                      item?._id ||
                      `rail-${index}`
                    }
                    item={item}
                    index={index}
                  />
                ))}
              </div>

              {!otherNewsLoading &&
                !otherNews.length && (
                  <p className="text-sm text-ink-500">
                    {t.noNewsAvailable}
                  </p>
                )}
            </div>
          </aside>
        </div>
      </article>

      <section className="mt-6 border-t border-line bg-surface py-8 sm:py-10 lg:py-12">
        <div className="shell">
          <SectionHeading
            title={t.moreNews}
            href={buildNewsFilterUrl({ page: 1 })}
            actionLabel={t.viewAll}
          />

          {otherNewsLoading ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="animate-pulse border-t-2 border-ink-950 pt-4"
                >
                  <div className="aspect-16/10 w-full bg-surface-2" />

                  <div className="mt-3 h-4 w-20 bg-surface-2" />

                  <div className="mt-3 h-5 w-full bg-surface-2" />

                  <div className="mt-2 h-5 w-3/4 bg-surface-2" />
                </div>
              ))}
            </div>
          ) : relatedNews.length ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {relatedNews.map((item, index) => (
                <div key={item?.id || item?._id || index} className="min-w-0">
                  <CompactStory item={item} />

                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-500">
              {t.noNewsAvailable}
            </p>
          )}

          <Link
            to={buildNewsFilterUrl({ page: 1 })}
            className="mt-9 flex items-center justify-center gap-2 border-2 border-ink-950 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
          >
            {t.AllNews}

            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <PopupAd
        ad={shouldShowAd(popupAd) ? popupAd : null}
        onClose={() => closeAd(getAdId(popupAd))}
      />
    </>
  );
}

export default NewsDetails;
