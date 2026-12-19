import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export const getAdId = (ad) =>
  ad?._id || ad?.id || "";

const fetchPublishedAds = async () => {
  const response = await fetch(
    `${API_BASE_URL}/ads/published`
  );

  if (!response.ok) {
    throw new Error(
      `Ads API Error: ${response.status}`
    );
  }

  const data = await response.json();

  if (
    !data?.success ||
    !Array.isArray(data?.ads)
  ) {
    return [];
  }

  const unique = [];
  const seen = new Set();

  for (const ad of data.ads) {
    const key = getAdId(ad);

    if (!key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    unique.push(ad);
  }

  return unique;
};

const shuffleArray = (array, seed = 1) => {
  const shuffled = [...array];
  let state = (seed * 9301 + 49297) % 233280 || 1;
  const nextRandom = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export default function usePublishedAds(limit = 5) {
  const [allAds, setAllAds] = useState([]);

  const [loading, setLoading] = useState(true);

  const [closedIds, setClosedIds] = useState({});

  const [rotationKey, setRotationKey] = useState(
    () => Math.floor(Math.random() * 100000)
  );

  useEffect(() => {
    let cancelled = false;

    const loadInitialAds = async () => {
      try {
        const unique = await fetchPublishedAds();

        if (!cancelled) {
          setAllAds(unique);
          setLoading(false);
        }
      } catch (error) {
        console.error(
          "usePublishedAds error:",
          error
        );

        if (!cancelled) {
          setAllAds([]);
          setLoading(false);
        }
      }
    };

    loadInitialAds();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let stopped = false;

    const refreshAds = async () => {
      try {
        const unique = await fetchPublishedAds();

        if (!stopped) {
          setAllAds(unique);
        }
      } catch (error) {
        console.error(
          "usePublishedAds refresh error:",
          error
        );
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        refreshAds();
      }
    };

    window.addEventListener("focus", refreshAds);
    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    const timer = setInterval(refreshAds, 60000);

    return () => {
      stopped = true;

      window.removeEventListener("focus", refreshAds);
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setRotationKey((prev) => prev + 1);
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const closeAd = useCallback((adId) => {
    if (!adId) {
      return;
    }

    setClosedIds((previous) => ({
      ...previous,
      [adId]: true,
    }));
  }, []);

  const shouldShowAd = useCallback(
    (ad) => {
      const adId = getAdId(ad);

      if (!adId) {
        return false;
      }

      if (closedIds[adId]) {
        return false;
      }

      if (ad && ad.isActive === false) {
        return false;
      }

      if (ad && ad.image === undefined && !ad.link) {
        return false;
      }

      return true;
    },
    [closedIds]
  );

  const validAds = useMemo(() => {
    return allAds.filter((ad) => {
      const adId = getAdId(ad);
      if (!adId || closedIds[adId]) {
        return false;
      }
      if (ad.isActive === false || ad.active === false) {
        return false;
      }
      return true;
    });
  }, [allAds, closedIds]);

  const shuffledAds = useMemo(() => {
    return shuffleArray(validAds, rotationKey + 1);
  }, [validAds, rotationKey]);

  const ads = useMemo(() => {
    return shuffledAds.slice(0, Math.max(0, limit));
  }, [shuffledAds, limit]);

  const getRandomAd = useCallback(() => {
    if (validAds.length === 0) return null;
    const shuffled = shuffleArray(
      validAds,
      rotationKey + 7
    );
    return shuffled[0];
  }, [validAds, rotationKey]);

  const getUniqueAds = useCallback(
    (count = 1) => {
      const available = shuffleArray(
        validAds,
        rotationKey + 13
      );
      const selected = [];
      const usedIds = new Set();
      for (let i = 0; i < available.length && selected.length < count; i++) {
        const adId = getAdId(available[i]);
        if (!usedIds.has(adId)) {
          usedIds.add(adId);
          selected.push(available[i]);
        }
      }
      return selected;
    },
    [validAds, rotationKey]
  );

  return {
    ads,
    allAds: validAds,
    loading,
    closeAd,
    shouldShowAd,
    getRandomAd,
    getUniqueAds,
    rotationKey,
  };
}
