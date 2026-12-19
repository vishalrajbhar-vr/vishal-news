import { useLanguage } from "../../context/LanguageContext";
import {
  buildNewsFilterUrl,
} from "../../constants/categories";
import { getStoryKey } from "../../utils/newsDisplay";
import {
  SectionHeading,
} from "../sections/SectionHeading";
import {
  CompactStory,
  HeroStory,
  StoryRow,
} from "../stories/StoryCards";

// CATEGORY SECTION

export function CategorySection({
  slug,
  label,
  items = [],
  variant = "grid",
}) {
  const { t } = useLanguage();

  if (!items.length) {
    return null;
  }

  const href = buildNewsFilterUrl({
    category: slug,
    page: 1,
  });

  const heading = (
    <SectionHeading
      title={label}
      href={href}
      actionLabel={t.viewAll}
    />
  );

  // LEAD VARIANT

  if (variant === "lead") {
    const [lead, ...rest] = items;

    return (
      <section className="mt-10 sm:mt-14">
        {heading}

        <div className="grid gap-7 sm:gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <HeroStory as="h2" item={lead} fill />
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-8 lg:col-span-7">
            {rest.slice(0, 6).map((item, itemIndex) => (
              <CompactStory
                key={getStoryKey(item, itemIndex)}
                item={item}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // LIST VARIANT

  if (variant === "list") {
    const half = Math.ceil(items.length / 2);

    const columns = [
      items.slice(0, half),
      items.slice(half),
    ];

    return (
      <section className="mt-10 sm:mt-14">
        {heading}

        <div className="grid gap-x-8 gap-y-8 lg:grid-cols-2 xl:gap-x-12">
          {columns.map((column, columnIndex) => (
            <div
              key={`list-col-${columnIndex}`}
              className="min-w-0 border-t-2 border-ink-950"
            >
              {column.map((item, itemIndex) => (
                <StoryRow
                  key={getStoryKey(item, itemIndex)}
                  item={item}
                  index={itemIndex}
                  showNumber
                />
              ))}
            </div>
          ))}
        </div>
      </section>
    );
  }

  // GRID VARIANT

  return (
    <section className="mt-10 sm:mt-14">
      {heading}

      <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-7">
        {items.slice(0, 8).map((item, itemIndex) => (
          <CompactStory
            key={getStoryKey(item, itemIndex)}
            item={item}
          />
        ))}
      </div>
    </section>
  );
}
