import { useState } from "react";
import { X } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

// AD BOX

function AdBox({
  ad,
  loading = false,
  onClose,
  className = "",
}) {
  const { language, t } = useLanguage();

  const label = t.advertisement || "Advertisement";

  const [imageError, setImageError] = useState(false);

  const adKey = ad?._id || ad?.id || ad?.image || "";

  const [prevAdKey, setPrevAdKey] = useState(adKey);

  if (prevAdKey !== adKey) {
    setPrevAdKey(adKey);
    setImageError(false);
  }

  // REMOVE

  const handleRemove = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (onClose) {
      onClose();
    }
  };

  const controls = (
    <span className="absolute right-1.5 top-1.5 z-10 flex items-center">
      <button
        type="button"
        onClick={handleRemove}
        aria-label={label}
        title={label}
        className="flex h-6 w-6 items-center justify-center border border-line bg-white/95 text-ink-500 transition-colors hover:border-ink-900 hover:text-ink-950"
      >
        <X size={13} strokeWidth={2.5} />
      </button>
    </span>
  );

  // BODY

  const renderBody = () => {
    if (loading) {
      return (
        <div className="flex h-48 w-full animate-pulse items-center justify-center bg-surface sm:h-64">
          <p className="text-xs font-medium text-ink-400">
            {language === "hi"
              ? "विज्ञापन लोड हो रहा है..."
              : "Loading advertisement..."}
          </p>
        </div>
      );
    }

    if (!ad || (!ad.image && !ad.link) || imageError) {
      return null;
    }

    if (ad.image) {
      const adImage = (
        <img
          src={ad.image}
          alt={ad.title || label}
          className="block h-auto w-full max-w-full bg-white object-contain"
          onError={() => setImageError(true)}
        />
      );

      if (ad.link) {
        return (
          <a
            href={ad.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block h-auto w-full overflow-hidden"
            title={ad.title || label}
          >
            {adImage}
          </a>
        );
      }

      return (
        <div
          className="block h-auto w-full overflow-hidden"
          title={ad.title || label}
        >
          {adImage}
        </div>
      );
    }

    if (ad.link) {
      return (
        <a
          href={ad.link}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full px-5 py-6 text-center text-sm font-semibold text-ink-700 transition-colors hover:text-accent-700"
          title={ad.title || label}
        >
          {ad.title || t.advertiseWithUs}
        </a>
      );
    }

    return null;
  };

  // RETURN — body null ho to poori ad hi gayab,

  const body = renderBody();

  if (!body) {
    return null;
  }

  return (
    <div
      className={`relative mx-auto w-full max-w-105 border border-dashed border-line-strong bg-paper ${className}`}
    >
      {body}
      {controls}
    </div>
  );
}

export default AdBox;
