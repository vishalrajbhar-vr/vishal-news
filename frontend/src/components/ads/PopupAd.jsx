import {
  useEffect,
  useRef,
  useState,
} from "react";

import AdBox from "../AdBox";
import useRandomPopupPosition from "../../hooks/useRandomPopupPosition";
import { getAdId } from "../../hooks/usePublishedAds";

// POPUP AD — dusri ad (fixed slot ke alawa):

const POPUP_WIDTH = 420;

function PopupAd({ ad, onClose, delay = 800 }) {
  const popupRef = useRef(null);

  const [snapshotAd, setSnapshotAd] = useState(null);

  const [everShown, setEverShown] = useState(false);

  const [visible, setVisible] = useState(false);

  const [imageInfo, setImageInfo] = useState(null);

  const [viewportH, setViewportH] = useState(() =>
    window.innerHeight
  );

  useEffect(() => {
    const onResize = () =>
      setViewportH(window.innerHeight);

    window.addEventListener("resize", onResize);

    return () =>
      window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!ad || everShown) {
      return;
    }

    const timer = setTimeout(() => {
      setSnapshotAd(ad);
      setVisible(true);
      setEverShown(true);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [ad, everShown, delay]);

  useEffect(() => {
    const snapshotId = getAdId(snapshotAd);

    if (!snapshotId || !snapshotAd?.image) {
      return;
    }

    let cancelled = false;

    const img = new Image();

    img.onload = () => {
      if (cancelled) {
        return;
      }

      const renderedWidth = Math.min(
        POPUP_WIDTH,
        window.innerWidth - 24
      );

      const height =
        (renderedWidth * img.naturalHeight) /
          Math.max(1, img.naturalWidth) +
        40;

      setImageInfo({
        id: snapshotId,
        height,
      });
    };

    img.onerror = () => {
      if (cancelled) {
        return;
      }

      setImageInfo({
        id: snapshotId,
        failed: true,
      });
    };

    img.src = snapshotAd.image;

    return () => {
      cancelled = true;
    };
  }, [snapshotAd]);

  const info =
    imageInfo &&
    imageInfo.id === getAdId(snapshotAd)
      ? imageInfo
      : null;

  const imageReady = snapshotAd?.image
    ? info !== null
    : Boolean(snapshotAd);

  const imageFailed = Boolean(
    snapshotAd?.image && info?.failed
  );

  const height = snapshotAd?.image
    ? info?.height ?? 0
    : 200;

  const tooTall = height > viewportH - 24;

  const active = Boolean(
    visible &&
      snapshotAd &&
      imageReady &&
      !imageFailed &&
      !tooTall
  );

  const popupPosition = useRandomPopupPosition(
    popupRef,
    active
  );

  useEffect(() => {
    if (!active) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setVisible(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        onKeyDown
      );
    };
  }, [active]);

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };

  if (!active || !popupPosition) {
    return null;
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[9998] bg-ink-950/50 backdrop-blur-md"
      />

      <div
        ref={popupRef}
        style={{
          position: "fixed",
          top: `${popupPosition.top}px`,
          left: `${popupPosition.left}px`,
          width:
            "min(420px, calc(100vw - 24px))",
        }}
        className="z-[9999]"
      >
        <div className="relative flex max-h-[calc(100vh-24px)] w-full flex-col overflow-hidden border border-line bg-surface shadow-2xl">
          <AdBox
            ad={snapshotAd}
            onClose={handleClose}
          />
        </div>
      </div>
    </>
  );
}

export default PopupAd;
