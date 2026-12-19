import React from "react";
import { RefreshCw } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

function RefreshButton({ onClick, refreshing = false, label = "Refresh" }) {
  const { t } = useLanguage();
  return (
    <button
      onClick={onClick}
      disabled={refreshing}
      title={t(label)}
      aria-label={t(label)}
      className="adm-btn adm-btn-outline h-10 w-10 shrink-0 p-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <RefreshCw
        size={17}
        className={refreshing ? "animate-spin" : ""}
      />
    </button>
  );
}

export default RefreshButton;
