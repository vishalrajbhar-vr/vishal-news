import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Newspaper, Play } from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import { buildNewsFilterUrl } from "../../constants/categories";
import {
  formatDate,
  formatViewCount,
  getCategoryLabel,
  getCategorySlug,
  getImage,
  getLocation,
  getNewsPath,
  getPublisher,
  getViewCount,
  getTitle,
  getType,
} from "../../utils/newsDisplay";

// IMAGE

export function StoryImage({
  item,
  ratio = "aspect-[16/10]",
  priority = false,
  className = "",
}) {
  const { language, t } = useLanguage();

  const [failed, setFailed] = useState(false);

  const image = getImage(item);
  const type = getType(item);

  const alt = getTitle(item, language, t.NewsTooth);

  return (
    <div
      className={`relative w-full overflow-hidden bg-surface-2 ${ratio} ${className}`}
    >
      {image && !failed ? (
        <img
          src={image}
          alt={alt}
          loading={
            priority ? "eager" : "lazy"
          }
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-surface-2 p-2 text-center sm:gap-2 sm:p-3">
          <Newspaper
            size={20}
            className="text-ink-400 sm:h-[22px] sm:w-[22px]"
          />

          <span className="eyebrow text-[9px] text-ink-400 sm:text-[10.5px]">
            {t.NewsTooth}
          </span>
        </div>
      )}

      {/* Breaking badge */}

      {item?.isBreaking && (
        <span className="eyebrow absolute left-0 top-0 bg-accent-600 px-1.5 py-0.5 text-[9px] text-white sm:px-2 sm:py-1 sm:text-[10.5px]">
          {t.breakingNews}
        </span>
      )}

      {/* Video badge */}

      {type === "video" && (
        <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-ink-950/85 text-white backdrop-blur-sm">
          <Play
            size={13}
            fill="currentColor"
          />
        </span>
      )}
    </div>
  );
}

// CATEGORY TAG

export function CategoryTag({
  item,
  tone = "light",
  className = "",
}) {
  const { language } = useLanguage();

  const slug = getCategorySlug(item);
  const label = getCategoryLabel(item, language);

  if (!label) {
    return null;
  }

  const content = (
    <span
      className={`eyebrow category-label ${tone === "dark"
        ? "text-accent-500"
        : "text-accent-700"
        } ${className}`}
    >
      {label}
    </span>
  );

  if (!slug) {
    return content;
  }

  return (
    <Link
      to={buildNewsFilterUrl({
        category: slug,
        page: 1,
      })}
      className="inline-block transition-colors hover:text-accent-500"
      onClick={(event) => event.stopPropagation()}
    >
      {content}
    </Link>
  );
}

// META LINE — date · location · views · byline

export function StoryMeta({
  item,
  className = "",
  tone = "light",
  showLocation = true,
  locationOverride,
  showViews = true,
  showPublisher = false,
  showDate = true,
}) {
  const { language } = useLanguage();

  const isDark = tone === "dark";

  const date = showDate
    ? formatDate(item, language)
    : "";

  const location = showLocation
    ? locationOverride ?? getLocation(item, language)
    : "";

  const views = showViews
    ? getViewCount(item)
    : null;

  const viewLabel = views !== null
    ? formatViewCount(views, language)
    : "";

  const publisher = showPublisher
    ? getPublisher(item, language)
    : "";

  const bits = [
    { value: date },
    { value: location },
    { value: viewLabel, isViews: true },
    { value: publisher },
  ].filter((bit) => bit.value);

  if (!bits.length) {
    return null;
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-medium tracking-[0.03em] ${isDark
        ? "text-white/45"
        : "text-ink-500"
        } ${className}`}
    >
      {bits.map(({ value, isViews }, index) => (
        <span
          key={`${value}-${index}`}
          className="flex items-center gap-2.5"
        >
          {index > 0 && (
            <span
              className={`h-1 w-1 rounded-full ${isDark
                ? "bg-white/30"
                : "bg-line-strong"
                }`}
            />
          )}

          <span className="flex items-center gap-1.5 uppercase">
            {isViews && <Eye size={13} aria-hidden="true" />}
            {value}
          </span>
        </span>
      ))}
    </div>
  );
}

// STORY TITLE — shared anchor styling

export function StoryTitle({
  item,
  as: Tag = "h3",
  size = "md",
  tone = "light",
  clamp = 3,
  className = "",
}) {
  const { language, t } = useLanguage();

  const title = getTitle(
    item,
    language,
    t.noTitle
  );

  const isDark = tone === "dark";

  const sizes = {
    hero: "text-[22px] sm:text-[32px] lg:text-[38px] xl:text-[40px]",
    lg: "text-lg sm:text-[22px]",
    md: "text-base sm:text-lg",
    sm: "text-[14.5px] sm:text-[15.5px]",
  };

  const lineHeights = {
    hero: language === "hi" ? "leading-[1.45] sm:leading-[1.5]" : "leading-[1.15]",
    lg: language === "hi" ? "leading-[1.45] sm:leading-[1.5]" : "leading-[1.25]",
    md: language === "hi" ? "leading-[1.45] sm:leading-[1.5]" : "leading-[1.35]",
    sm: language === "hi" ? "leading-[1.45] sm:leading-[1.5]" : "leading-snug",
  };

  const clamps = {
    2: "line-clamp-2",
    3: "line-clamp-3",
    4: "line-clamp-4",
  };

  return (
    <Tag
      className={`font-display font-bold wrap-break-word transition-colors ${isDark
        ? "text-white group-hover:text-accent-400"
        : "text-ink-950 group-hover:text-navy-800"
        } ${sizes[size] || sizes.md} ${lineHeights[size] || lineHeights.md} ${clamps[clamp] || ""} ${className}`}
    >
      <Link
        to={getNewsPath(item)}
        className="no-underline transition-colors hover:text-accent-600"
      >
        {title}
      </Link>
    </Tag>
  );
}
