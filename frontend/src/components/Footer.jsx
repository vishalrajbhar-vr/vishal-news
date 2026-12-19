import { Link } from "react-router-dom";

import { useLanguage } from "../context/LanguageContext";
import {
  CATEGORIES,
  buildNewsFilterUrl,
} from "../constants/categories";

// FOOTER

const FOOTER_SECTION_SLUGS = [
  "national",
  "international",
  "politics",
  "business",
  "sports",
  "technology",
  "health",
  "education",
];

const footerSections = CATEGORIES.filter(
  (category) =>
    FOOTER_SECTION_SLUGS.includes(category.slug)
);

function Footer() {
  const { language, t } = useLanguage();

  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-white/85">
      {/* MAIN GRID */}

      <div className="shell grid grid-cols-1 gap-x-8 gap-y-9 py-10 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4 lg:py-16">
        {/* BRAND */}

        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <span className="flex h-11 w-40 shrink-0 items-center justify-center overflow-hidden rounded bg-paper ring-1 ring-white/15 sm:h-12 sm:w-48">
              <img
                src="/images/News_tooth.jpeg"
                alt="News Tooth"
                className="h-full w-full object-contain"
              />
            </span>

          </Link>

          <p className="mt-5 max-w-xs text-sm font-semibold leading-relaxed text-white/80 transition-colors hover:text-white">
            {t.footerDescription}
          </p>
        </div>

        {/* SECTIONS */}

        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <h3 className="eyebrow border-b border-white/15 pb-3 text-base font-medium tracking-wide text-accent-600 sm:text-md">
            {t.sections}
          </h3>

          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4 sm:gap-x-6 lg:grid-cols-2 lg:gap-x-4">
            {footerSections.map((category) => (
              <li key={category.slug}>
                <Link
                  to={buildNewsFilterUrl({
                    category: category.slug,
                    page: 1,
                  })}
                  className="wrap-break-word text-sm font-semibold text-white/85 transition-colors hover:text-white"
                >
                  {language === "hi"
                    ? category.hi
                    : category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* REGION */}

        <div className="min-w-0">
          <h3 className="eyebrow border-b border-white/15 pb-3 text-base font-medium tracking-wide text-accent-600 sm:text-md">
            {language === "hi"
              ? "भारत और दुनिया"
              : "India & World"}
          </h3>

          <p className="mt-4 max-w-68 text-sm font-semibold leading-relaxed text-white/80 transition-colors hover:text-white">
            {language === "hi"
              ? "भारत के सभी राज्यों और दुनिया भर से ताजा खबरें देखें।"
              : "News from all Indian states, union territories, and around the world."}
          </p>

          <ul className="mt-4 space-y-2.5">

            <li>
              <Link
                to={buildNewsFilterUrl({
                  category: "national",
                  page: 1,
                })}
                className="text-sm font-semibold text-white/85 transition-colors hover:text-white"
              >
                {language === "hi"
                  ? "राष्ट्रीय"
                  : "National"}
              </Link>
            </li>

            <li>
              <Link
                to={buildNewsFilterUrl({
                  category: "international",
                  page: 1,
                })}
                className="text-sm font-semibold text-white/85 transition-colors hover:text-white"
              >
                {language === "hi"
                  ? "अंतर्राष्ट्रीय"
                  : "International"}
              </Link>
            </li>
          </ul>
        </div>

        {/* COMPANY */}

        <div className="min-w-0">
          <h3 className="eyebrow border-b border-white/15 pb-3 text-base font-medium tracking-wide text-accent-600 sm:text-md">
            {language === "hi"
              ? "जानकारी"
              : "Information"}
          </h3>

          <ul className="mt-4 space-y-2.5">
            <li>
              <Link
                to="/about"
                className="text-sm font-semibold text-white/85 transition-colors hover:text-white"
              >
                {t.about}
              </Link>
            </li>

            <li>
              <Link
                to="/contact"
                className="text-sm font-semibold text-white/85 transition-colors hover:text-white"
              >
                {t.contact}
              </Link>
            </li>

            <li>
              <Link
                to="/news?page=1"
                className="text-sm font-semibold text-white/85 transition-colors hover:text-white"
              >
                {t.AllNews}
              </Link>

            </li>
          </ul>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-white/10">
        <div className="shell flex flex-col items-center justify-center gap-2 py-5 text-center text-xs font-semibold text-white/85 sm:flex-row sm:gap-3 sm:text-sm">
          <p className="max-w-full wrap-break-word transition-colors hover:text-white">
            © {year} {t.NewsTooth} — {t.allRightsReserved}
            <span className="mt-1 block sm:mt-0 sm:ml-2 sm:inline">
              {language === "hi" ? "द्वारा विकसित -" : "Developed by -"}
              {" "}
              <a
                href="https://ssdinformatics.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-white/85 transition-colors hover:text-white"
              >
                SSD Informatics Pvt. Ltd.
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
