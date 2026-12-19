import AdBox from "../AdBox";

// AD SLOT

export function AdSlot({
  ad,
  loading,
  shouldShow,
  onClose,
  width = "wide",
  className = "",
}) {
  const showSkeleton = Boolean(loading && !ad);

  if (!showSkeleton && (!ad || !shouldShow)) {
    return null;
  }

  const isValidAd = ad && (ad.image || ad.link);

  if (!showSkeleton && !isValidAd) {
    return null;
  }

  return (
    <div className={`flex justify-center ${className}`} data-ad-container>
      <AdBox
        ad={ad}
        loading={showSkeleton}
        onClose={onClose}
        className={
          width === "wide"
            ? "max-w-[760px]"
            : ""
        }
      />
    </div>
  );
}
