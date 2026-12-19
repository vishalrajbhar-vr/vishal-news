import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import {
  CATEGORIES,
  buildNewsFilterUrl,
  normalizeCategory,
  normalizeState,
} from "../../constants/categories";

// PRIMARY NAVIGATION (MOBILE STICKY FILTER HEADER)

const PREFERRED_ORDER = [
  "politics",
  "sports",
  "business",
  "technology",
  "education",
  "health",
  "entertainment",
  "crime",
];

const sortCategories = () =>
  [...CATEGORIES].sort((a, b) => {
    const aIndex = PREFERRED_ORDER.indexOf(
      a.slug
    );
    const bIndex = PREFERRED_ORDER.indexOf(
      b.slug
    );

    if (aIndex === -1 && bIndex === -1) {
      return a.name.localeCompare(b.name);
    }

    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;

    return aIndex - bIndex;
  });

function PrimaryNav() {
  const { language, t } = useLanguage();

  const location = useLocation();
  const { category } = useParams();
  const [searchParams] = useSearchParams();

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const listRef = useRef(null);

  const [edges, setEdges] = useState({
    left: false,
    right: false,
  });

  // ACTIVE FILTERS (URL se)

  const selectedCategory = normalizeCategory(
    category || searchParams.get("category")
  );

  const selectedState = normalizeState(
    searchParams.get("state")
  );

  const selectedSearch = (
    searchParams.get("search") || ""
  ).trim();

  // NAV ITEMS

  const navItems = useMemo(() => {
    const orderedCategories = sortCategories();

    const categoryItems =
      orderedCategories.map((category) => ({
        key: `category-${category.slug}`,
        kind: "category",
        value: category.slug,
        icon: category.icon,
        label:
          language === "hi"
            ? category.hi
            : category.name,
        to: buildNewsFilterUrl({
          category: category.slug,
          page: 1,
        }),
      }));

    const sportsIndex = categoryItems.findIndex(
      (item) => item.value === "sports"
    );
    const stateItem = {
      key: "state-uttar-pradesh",
      kind: "state",
      value: "Uttar Pradesh",
      icon: "📍",
      label:
        language === "hi"
          ? "उत्तर प्रदेश"
          : "Uttar Pradesh",
      to: buildNewsFilterUrl({
        state: "Uttar Pradesh",
        page: 1,
      }),
    };
    const categoriesBeforeState =
      sportsIndex === -1
        ? categoryItems
        : categoryItems.slice(0, sportsIndex + 1);
    const categoriesAfterState =
      sportsIndex === -1
        ? []
        : categoryItems.slice(sportsIndex + 1);

    return [
      {
        key: "all",
        kind: "all",
        icon: "📰",
        label: t.AllNews,
        to: buildNewsFilterUrl({ page: 1 }),
        strong: true,
      },
      ...categoriesBeforeState,
      stateItem,
      ...categoriesAfterState,
    ];
  }, [language, t]);

  // ACTIVE STATE

  const isActive = useCallback(
    (item) => {

      if (item.kind === "all") {
        return (
          location.pathname === "/news" &&
          !selectedCategory &&
          !selectedState &&
          !selectedSearch
        );
      }

      if (item.kind === "category") {
        return selectedCategory === item.value;
      }

      if (item.kind === "state") {
        return selectedState === item.value;
      }

      return false;
    },
    [
      location.pathname,
      selectedCategory,
      selectedState,
      selectedSearch,
    ]
  );

  // SCROLL EDGE ARROWS

  const updateEdges = useCallback(() => {
    const element = listRef.current;

    if (!element) {
      return;
    }

    setEdges({
      left: element.scrollLeft > 4,
      right:
        element.scrollLeft + element.clientWidth <
        element.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    updateEdges();

    const element = listRef.current;

    if (!element) {
      return;
    }

    element.addEventListener(
      "scroll",
      updateEdges,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      updateEdges
    );

    const timer = setTimeout(
      updateEdges,
      400
    );

    return () => {
      element.removeEventListener(
        "scroll",
        updateEdges
      );

      window.removeEventListener(
        "resize",
        updateEdges
      );

      clearTimeout(timer);
    };
  }, [updateEdges, navItems.length]);

  const scrollList = (direction) => {
    listRef.current?.scrollBy({
      left: direction * 260,
      behavior: "smooth",
    });
  };

  // DRAWER

  useEffect(() => {
    document.body.style.overflow = drawerOpen
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // NAV LINK (row + drawer dono me)

  const renderLink = (
    item,
    variant = "row"
  ) => {
    const active = isActive(item);

    if (variant === "drawer") {
      return (
        <Link
          key={item.key}
          to={item.to}
          onClick={() => setDrawerOpen(false)}
          className={`
            flex items-center justify-between gap-3 border-b border-line py-3 text-sm transition-colors
            ${
              active
                ? "bg-accent-100 font-bold text-accent-800"
                : "font-bold text-black hover:bg-surface-2 hover:text-accent-800"
            }
          `}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="shrink-0 text-base leading-none" aria-hidden="true">
              {item.icon}
            </span>

            <span className="truncate">
              {item.label}
            </span>
          </span>

          <span
            className={`text-xs transition-transform ${
              active
                ? "text-accent-600"
                : "text-ink-300"
            }`}
          >
            →
          </span>
        </Link>
      );
    }

    return (
      <li key={item.key} className="shrink-0">
        <Link
          to={item.to}
          className={`
            group relative flex h-11 items-center gap-1.5 whitespace-nowrap px-3 text-[12.5px] uppercase tracking-[0.09em] transition-colors sm:gap-2 sm:px-3.5 sm:text-[13px]
            ${
              active
                ? "bg-accent-100 font-bold text-accent-800 hover:bg-accent-100"
                : item.strong
                  ? "font-bold text-black hover:bg-surface-2 hover:text-accent-700"
                  : "font-bold text-black hover:bg-surface-2 hover:text-accent-800"
            }
          `}
        >
          <span className="shrink-0 text-base leading-none" aria-hidden="true">
            {item.icon}
          </span>

          <span>{item.label}</span>

          {active && (
            <span className="absolute inset-x-2.5 bottom-0 h-0.75 bg-accent-600" />
          )}
        </Link>
      </li>
    );
  };

  // RETURN

  return (
    <>
      <nav className="sticky top-(--masthead-h,73px) z-40 border-b border-line bg-white/95 backdrop-blur-sm lg:hidden">
        <div className="shell flex h-11 items-center">
          {/* MOBILE: DRAWER TRIGGER */}

          <button
            type="button"
            onClick={() =>
              setDrawerOpen(true)
            }
            className="-ml-1 flex h-11 shrink-0 items-center gap-1.5 pr-2 text-ink-800 transition-colors hover:text-accent-700 sm:gap-2 lg:hidden"
            aria-label={t.menu}
          >
            <Menu size={18} />

            <span className="text-[11px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em]">
              {t.menu}
            </span>
          </button>

          <span className="mx-1.5 h-5 w-px shrink-0 bg-line lg:hidden" />

          <div className="relative flex min-w-0 flex-1 items-center">
            {/* SCROLL LEFT */}

            {edges.left && (
              <button
                type="button"
                onClick={() =>
                  scrollList(-1)
                }
                className="absolute left-0 z-10 flex h-11 w-9 items-center justify-start bg-linear-to-r from-white via-white to-transparent pl-1 text-ink-600 transition-colors hover:text-accent-700"
                aria-label="Scroll sections left"
              >
                <ChevronLeft size={17} />
              </button>
            )}

            {/* SECTION LIST */}

            <ul
              ref={listRef}
              className="no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto"
            >
              {navItems.map((item) =>
                renderLink(item)
              )}
            </ul>

            {/* SCROLL RIGHT */}

            {edges.right && (
              <button
                type="button"
                onClick={() =>
                  scrollList(1)
                }
                className="absolute right-0 z-10 flex h-11 w-9 items-center justify-end bg-linear-to-l from-white via-white to-transparent pr-1 text-ink-600 transition-colors hover:text-accent-700"
                aria-label="Scroll sections right"
              >
                <ChevronRight size={17} />
              </button>
            )}
          </div>
        </div>
      </nav>

      <div
        onClick={() =>
          setDrawerOpen(false)
        }
        className={`fixed inset-0 z-50 bg-ink-950/60 transition-opacity duration-300 lg:hidden ${
          drawerOpen
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      />

      <aside
        aria-hidden={!drawerOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-sm flex-col bg-paper shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          drawerOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* Drawer header */}

        <div className="flex items-center justify-between border-b-2 border-ink-950 px-5 py-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
            {t.sections}
          </span>

          <button
            type="button"
            onClick={() =>
              setDrawerOpen(false)
            }
            className="flex h-8 w-8 items-center justify-center border border-line text-ink-600 transition-colors hover:border-ink-900 hover:text-ink-950"
            aria-label={t.closeMenu}
          >
            <X size={16} />
          </button>
        </div>

        {/* Drawer body */}

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <nav className="flex flex-col">
            {navItems
              .filter(
                (item) =>
                  item.kind !== "category"
              )
              .map((item) =>
                renderLink(item, "drawer")
              )}
          </nav>

          <div className="mt-6 mb-2 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />

            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black">
              {t.categories}
            </span>

            <span className="h-px flex-1 bg-line" />
          </div>

          <nav className="grid grid-cols-1 gap-x-4 min-[380px]:grid-cols-2">
            {navItems
              .filter(
                (item) =>
                  item.kind === "category"
              )
              .map((item) =>
                renderLink(item, "drawer")
              )}
          </nav>
        </div>

        {/* Drawer footer */}

        <div className="border-t border-line px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/about"
              onClick={() => setDrawerOpen(false)}
              className="text-xs font-bold uppercase tracking-[0.12em] text-black transition-colors hover:text-accent-700"
            >
              {t.about}
            </Link>

            <Link
              to="/contact"
              onClick={() => setDrawerOpen(false)}
              className="text-xs font-bold uppercase tracking-[0.12em] text-black transition-colors hover:text-accent-700"
            >
              {t.contact}
            </Link>

          </div>
        </div>
      </aside>
    </>
  );
}

export default PrimaryNav;
