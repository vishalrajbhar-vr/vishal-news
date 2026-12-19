import { useLanguage } from "../context/LanguageContext";

// LOADER / SPLASH

const sizes = {
  sm: {
    spinner: "h-6 w-6 border-2",
    text: "text-xs",
  },
  md: {
    spinner: "h-10 w-10 border-[3px]",
    text: "text-sm",
  },
  lg: {
    spinner: "h-14 w-14 border-4",
    text: "text-base",
  },
};

function Loader({
  fullScreen = false,
  text = "Loading...",
  size = "md",
}) {
  const { t } = useLanguage();

  const currentSize = sizes[size] || sizes.md;

  // FULLSCREEN SPLASH

  if (fullScreen) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={text || t.loadingLatestNews}
        className="flex min-h-screen w-full items-center justify-center bg-linear-to-br from-navy-50 via-white to-accent-50 px-5 py-10"
      >
        <div className="w-full text-center">
          <span className="mx-auto flex h-14 w-48 items-center justify-center overflow-hidden rounded-lg sm:h-16 sm:w-56">
            <img
              src="/images/News_tooth.jpeg"
              alt="News Tooth"
              className="h-full w-full object-contain"
            />
          </span>

          <div className="loader-divider mx-auto my-7 h-px w-full max-w-56 bg-line" />

          <div className="flex items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="h-5 w-5 animate-spin rounded-full border-2 border-navy-100 border-t-accent-600"
            />
            <p className="text-sm font-semibold text-ink-700">
              {text || t.loadingLatestNews}
            </p>
          </div>

          <p className="mt-3 text-xs text-ink-400">
            {t.websiteTagline}
          </p>
        </div>
      </div>
    );
  }

  // INLINE SPINNER

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={text || t.loadingLatestNews}
      className="flex w-full flex-col items-center justify-center gap-4 py-12"
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className={`${currentSize.spinner} motion-safe:animate-spin rounded-full border-line-strong border-t-navy-700`}
        />

        <div
          aria-hidden="true"
          className="absolute h-2 w-2 rounded-full bg-accent-600"
        />
      </div>

      {text && (
        <p
          className={`${currentSize.text} font-medium text-ink-500`}
        >
          {text}
        </p>
      )}
    </div>
  );
}

export default Loader;
