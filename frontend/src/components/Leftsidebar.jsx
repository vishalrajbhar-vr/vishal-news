import { Link, useLocation, useSearchParams } from "react-router-dom";

import { useLanguage } from "../context/LanguageContext";
import {
  buildNewsFilterUrl,
  CATEGORIES,
  normalizeState,
} from "../constants/categories";

function LeftSidebar() {
  const { language, t } = useLanguage();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category");
  const selectedDirection = searchParams.get("direction");
  const selectedState = normalizeState(searchParams.get("state"));

  const prioritySlugs = ["politics", "sports"];
  const categories = [...CATEGORIES].sort((a, b) => {
    const aPriority = prioritySlugs.indexOf(a.slug);
    const bPriority = prioritySlugs.indexOf(b.slug);

    if (aPriority === -1 && bPriority === -1) {
      return a.name.localeCompare(b.name);
    }

    if (aPriority === -1) return 1;
    if (bPriority === -1) return -1;

    return aPriority - bPriority;
  });
  const primaryCategories = categories.slice(0, prioritySlugs.length);
  const remainingCategories = categories.slice(prioritySlugs.length);

  const isAllNewsActive =
    location.pathname === "/news" &&
    !selectedCategory &&
    !selectedDirection &&
    !searchParams.get("state") &&
    !searchParams.get("search");

  const renderCategoryLink = (category) => {
    const isActive = selectedCategory === category.slug;
    const label = language === "hi" ? category.hi : category.name;

    return (
      <li key={category.slug}>
        <Link
          to={buildNewsFilterUrl({
            category: category.slug,
            page: 1,
          })}
          aria-current={isActive ? "page" : undefined}
          className={`group flex min-h-10 items-center gap-3 rounded-sm px-3 py-2.5 font-extrabold transition-colors ${
            isActive
              ? "bg-accent-50 text-accent-800"
              : "text-ink-700 hover:bg-paper hover:text-accent-700"
          }`}
        >
          <span className="shrink-0 text-xl leading-none xl:text-2xl" aria-hidden="true">
            {category.icon}
          </span>

          <span className="min-w-0 flex-1 truncate text-lg xl:text-[22px]">
            {label}
          </span>

          {isActive && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600" />
          )}
        </Link>
      </li>
    );
  };

  const isUttarPradeshActive =
    selectedState === "Uttar Pradesh";

  return (
    <aside className="w-full bg-surface">
      <nav aria-label={t.categories} className="px-3 py-4">
        <Link
          to={buildNewsFilterUrl({ page: 1 })}
          aria-current={isAllNewsActive ? "page" : undefined}
          className={`group flex items-center gap-3 rounded-sm px-3 py-2.5 font-bold transition-colors ${
            isAllNewsActive
              ? "text-accent-800"
              : "text-ink-800 hover:text-accent-700"
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center text-xl leading-none ${
              isAllNewsActive
                ? "text-accent-700"
                : "text-ink-500 group-hover:text-accent-700"
            }`}
          >
            <span aria-hidden="true">📰</span>
          </span>

          <span className="min-w-0 flex-1 truncate text-lg font-bold xl:text-xl">
            {t.AllNews}
          </span>
        </Link>

        <div className="mb-2 mt-6 px-3">
          <h2 className="text-sm font-extrabold text-ink-700">
            {t.categories}
          </h2>
        </div>

        <ul className="space-y-0.5">
          {primaryCategories.map(renderCategoryLink)}
        </ul>

        <ul className="mt-2 space-y-0.5">
          <li>
            <Link
              to={buildNewsFilterUrl({
                state: "Uttar Pradesh",
                page: 1,
              })}
              aria-current={
                isUttarPradeshActive ? "page" : undefined
              }
              className={`group flex min-h-10 items-center gap-3 rounded-sm px-3 py-2.5 font-extrabold transition-colors ${
                isUttarPradeshActive
                  ? "bg-accent-50 text-accent-800"
                  : "text-ink-700 hover:bg-paper hover:text-accent-700"
              }`}
            >
              <span
                className="shrink-0 text-xl leading-none xl:text-2xl"
                aria-hidden="true"
              >
                📍
              </span>
              <span className="min-w-0 flex-1 truncate text-lg xl:text-[22px]">
                {language === "hi"
                  ? "उत्तर प्रदेश"
                  : "Uttar Pradesh"}
              </span>
              {isUttarPradeshActive && (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600" />
              )}
            </Link>
          </li>
        </ul>

        <ul className="mt-2 space-y-0.5 border-t border-line pt-2">
          {remainingCategories.map(renderCategoryLink)}
        </ul>
      </nav>
    </aside>
  );
}

export default LeftSidebar;
