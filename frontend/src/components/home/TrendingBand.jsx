import { useLanguage } from "../../context/LanguageContext";
import {
  buildNewsFilterUrl,
} from "../../constants/categories";
import { getStoryKey } from "../../utils/newsDisplay";
import {
  SectionHeading,
} from "../sections/SectionHeading";
import { RankItem } from "../stories/StoryCards";

// TRENDING BAND

export function TrendingBand({ items = [] }) {
  const { t } = useLanguage();

  if (items.length < 3) {
    return null;
  }

  const half = Math.ceil(items.length / 2);

  const columns = [
    items.slice(0, half),
    items.slice(half),
  ];

  return (
    <section className="mt-10 bg-ink-950 py-8 sm:mt-14 sm:py-10 lg:py-14">
      <div className="shell">
        <SectionHeading
          tone="dark"
          eyebrow={t.live}
          title={t.trendingNow}
          href={buildNewsFilterUrl({ page: 1 })}
          actionLabel={t.viewAll}
        />

        <div className="grid gap-x-8 lg:grid-cols-2 xl:gap-x-12">
          {columns.map((column, columnIndex) => (
            <div
              key={`trending-col-${columnIndex}`}
              className="min-w-0 border-t border-white/10 pt-2 lg:border-t-0 lg:pt-0"
            >
              {column.map((item, itemIndex) => (
                <RankItem
                  key={getStoryKey(item, itemIndex)}
                  item={item}
                  rank={
                    columnIndex * column.length +
                    itemIndex +
                    1
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
