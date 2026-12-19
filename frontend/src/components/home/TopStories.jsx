import { useLanguage } from "../../context/LanguageContext";
import {
  buildNewsFilterUrl,
} from "../../constants/categories";
import { getStoryKey } from "../../utils/newsDisplay";
import {
  SectionHeading,
} from "../sections/SectionHeading";
import { CompactStory } from "../stories/StoryCards";

// TOP STORIES

export function TopStories({ items = [] }) {
  const { t } = useLanguage();

  if (items.length < 3) {
    return null;
  }

  return (
    <section className="mt-10 sm:mt-14">
      <SectionHeading
        eyebrow={t.exploreSections}
        title={t.topStories}
        href={buildNewsFilterUrl({ page: 1 })}
        actionLabel={t.viewAll}
      />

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
