import { Link } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext";
import {
  getNewsPath,
  getTitle,
} from "../../utils/newsDisplay";
import {
  CategoryTag,
  StoryImage,
  StoryMeta,
  StoryTitle,
} from "./StoryCardParts";

// STORY CARDS

// HERO — front page lead

export function HeroStory({
  item,
  as: Tag = "h1",
  fill = false,
  metaInCategoryRow = false,
}) {
  const { language } = useLanguage();

  if (!item) {
    return null;
  }

  const rawDescription =
    item.description ||
    item.shortDescription ||
    item.content ||
    "";

  const description =
    typeof rawDescription === "object" &&
      rawDescription
      ? rawDescription[language] ||
      rawDescription.en ||
      rawDescription.hi ||
      ""
      : rawDescription;

  return (
    <article
      className={`group flex min-w-0 flex-col ${fill ? "h-full" : ""
        }`}
    >
      <Link
        to={getNewsPath(item)}
        aria-label={getTitle(item, language)}
        className="block"
      >
        <StoryImage
          item={item}
          ratio="aspect-[16/10] sm:aspect-[16/9]"
          priority
        />
      </Link>

      <div className="mt-3.5 sm:mt-4 lg:mt-5">
        <div
          className={
            metaInCategoryRow
              ? "flex flex-wrap items-center gap-x-3 gap-y-2"
              : "flex items-center gap-3"
          }
        >
          <CategoryTag item={item} />

          {item?.isBreaking && (
            <span className="h-1.5 w-1.5 rounded-full bg-accent-600 live-dot" />
          )}

          {metaInCategoryRow && (
            <StoryMeta
              item={item}
              showPublisher={false}
              className="sm:ml-auto"
            />
          )}
        </div>

        <StoryTitle
          item={item}
          as={Tag}
          size="hero"
          clamp={4}
          className="mt-2 sm:mt-2.5"
        />

        <p
          className={`mt-2.5 line-clamp-3 text-sm text-black sm:mt-3 sm:text-[15px] lg:text-base ${language === "hi" ? "leading-[1.75] sm:leading-[1.8]" : "leading-relaxed"
            }`}
        >
          {description}
        </p>

        {!metaInCategoryRow && (
          <StoryMeta
            item={item}
            showPublisher={false}
            className="mt-4 border-t border-line pt-3"
          />
        )}
      </div>
    </article>
  );
}

// SECONDARY — hero ke saath supporting story

export function SecondaryStory({ item }) {
  if (!item) {
    return null;
  }

  return (
    <article className="group flex min-w-0 flex-col">
      <Link
        to={getNewsPath(item)}
        aria-label="Story"
        className="block"
      >
        <StoryImage
          item={item}
          ratio="aspect-[16/9]"
        />
      </Link>

      <div className="mt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <CategoryTag item={item} />
          <StoryMeta
            item={item}
            className="sm:ml-auto"
          />
        </div>

        <StoryTitle
          item={item}
          size="lg"
          clamp={3}
          className="mt-2"
        />
      </div>
    </article>
  );
}

// STORY ROW — image left, content right

export function StoryRow({
  item,
  index,
  showNumber = false,
  className = "",
}) {
  const { language } = useLanguage();

  if (!item) {
    return null;
  }

  const rawDescription =
    item.description || item.shortDescription || "";

  const description =
    typeof rawDescription === "object" &&
      rawDescription
      ? rawDescription[language] ||
      rawDescription.en ||
      rawDescription.hi ||
      ""
      : rawDescription;

  return (
    <article
      className={`group flex min-w-0 gap-3.5 border-b border-line py-4 transition-colors sm:gap-6 sm:py-5 ${className}`}
    >
      {/* Number (list variants) */}

      {showNumber && index !== undefined && (
        <span className="hidden w-8 shrink-0 pt-1 font-display text-2xl font-bold leading-none text-ink-300 sm:block">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}

      {/* Image */}

      <Link
        to={getNewsPath(item)}
        aria-label={getTitle(item, language)}
        className="block w-26 shrink-0 min-[420px]:w-32 sm:w-44 md:w-48 xl:w-56"
      >
        <StoryImage
          item={item}
          ratio="aspect-[4/3]"
        />
      </Link>

      {/* Content */}

      <div className="min-w-0 flex-1">
        <CategoryTag item={item} />

        <StoryTitle
          item={item}
          size="md"
          clamp={3}
          className="mt-1.5"
        />

        <p
          className={`mt-2 hidden line-clamp-2 text-sm text-black sm:block ${language === "hi" ? "leading-[1.8]" : "leading-relaxed"
            }`}
        >
          {description}
        </p>

        <StoryMeta
          item={item}
          className="mt-2.5"
        />
      </div>
    </article>
  );
}

// COMPACT — grid card

export function CompactStory({ item }) {
  if (!item) {
    return null;
  }

  return (
    <article className="group flex min-w-0 flex-col ">
      <Link
        to={getNewsPath(item)}
        aria-label="Story"
        className="block"
      >
        <StoryImage item={item} ratio="aspect-[16/10]" />
      </Link>

      <div className="mt-3">
        <CategoryTag item={item} />

        <StoryTitle
          item={item}
          size="md"
          clamp={3}
          className="mt-1.5"
        />

        <StoryMeta
          item={item}
          className="mt-2.5"
        />
      </div>
    </article>
  );
}

// RAIL STORY — thumbnail + title, tight list

export function RailStory({
  item,
  index,
  showNumber = false,
}) {
  if (!item) {
    return null;
  }

  return (
    <article className="group flex gap-3.5 border-b border-line pb-4 last:border-0 last:pb-0">
      {showNumber && index !== undefined && (
        <span className="hidden w-5 shrink-0 pt-0.5 font-display text-lg font-bold leading-none text-accent-600 sm:block">
          {index + 1}
        </span>
      )}

      <Link
        to={getNewsPath(item)}
        aria-label="Story"
        className="block w-20 shrink-0 sm:w-24"
      >
        <StoryImage item={item} ratio="aspect-[4/3]" />
      </Link>

      <div className="min-w-0 flex-1">
        <StoryTitle
          item={item}
          size="sm"
          clamp={3}
        />

        <StoryMeta
          item={item}
          showLocation={false}
          className="mt-1.5"
        />
      </div>
    </article>
  );
}

// RANK ITEM — numbered trending entry (dark band)

export function RankItem({ item, rank }) {
  if (!item) {
    return null;
  }

  return (
    <article className="group flex items-start gap-4 border-b border-white/10 py-4 last:border-0 last:pb-0">
      <span className="w-8 shrink-0 font-display text-[34px] font-black leading-[0.85] text-white/15 transition-colors group-hover:text-accent-500">
        {rank}
      </span>

      <div className="min-w-0 flex-1">
        <CategoryTag item={item} tone="dark" />

        <StoryTitle
          item={item}
          size="sm"
          tone="dark"
          clamp={3}
          className="mt-1.5"
        />

        <StoryMeta
          item={item}
          tone="dark"
          showLocation={false}
          className="mt-1.5"
        />
      </div>
    </article>
  );
}

// LATEST MODULE — rail me recent headlines

export function LatestModule({ items = [] }) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, index) => (
        <RailStory
          key={
            item?.id || item?._id || `latest-${index}`
          }
          item={item}
          index={index}
        />
      ))}

      {!items.length && (
        <p className="text-sm text-ink-500">
          {t.noResultsTitle}
        </p>
      )}
    </div>
  );
}
