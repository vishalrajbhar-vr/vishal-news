import {
  useLayoutEffect,
  useState,
} from "react";

const SAFE_MARGIN = 12;
const FALLBACK_WIDTH = 420;
const FALLBACK_HEIGHT = 320;

const getBounds = (popupRef) => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const element = popupRef?.current;

  const width = Math.min(
    element?.offsetWidth || FALLBACK_WIDTH,
    Math.max(0, viewportWidth - SAFE_MARGIN * 2)
  );

  const height = Math.min(
    element?.offsetHeight || FALLBACK_HEIGHT,
    Math.max(0, viewportHeight - SAFE_MARGIN * 2)
  );

  const maxLeft = Math.max(
    SAFE_MARGIN,
    viewportWidth - width - SAFE_MARGIN
  );

  const maxTop = Math.max(
    SAFE_MARGIN,
    viewportHeight - height - SAFE_MARGIN
  );

  return {
    minLeft: Math.min(SAFE_MARGIN, maxLeft),
    maxLeft,
    minTop: Math.min(SAFE_MARGIN, maxTop),
    maxTop,
  };
};

const randomPosition = () => {
  const { minLeft, maxLeft, minTop, maxTop } =
    getBounds(null);

  return {
    left:
      minLeft +
      Math.random() * Math.max(0, maxLeft - minLeft),
    top:
      minTop +
      Math.random() * Math.max(0, maxTop - minTop),
  };
};

const clampPosition = (position, popupRef) => {
  const { minLeft, maxLeft, minTop, maxTop } =
    getBounds(popupRef);

  return {
    left: Math.min(
      Math.max(position.left, minLeft),
      maxLeft
    ),
    top: Math.min(
      Math.max(position.top, minTop),
      maxTop
    ),
  };
};

export default function useRandomPopupPosition(
  popupRef,
  active
) {
  const [state, setState] = useState({
    active: false,
    position: null,
  });

  if (state.active !== active) {
    setState({
      active,
      position: active
        ? randomPosition()
        : null,
    });
  }

  const position = state.position;

  useLayoutEffect(() => {
    if (!active || !position) {
      return;
    }

    const reposition = () => {
      setState((previous) => {
        if (!previous.position) {
          return previous;
        }

        const clamped = clampPosition(
          previous.position,
          popupRef
        );

        if (
          clamped.left === previous.position.left &&
          clamped.top === previous.position.top
        ) {
          return previous;
        }

        return {
          ...previous,
          position: clamped,
        };
      });
    };

    reposition();

    window.addEventListener("resize", reposition);
    window.addEventListener(
      "orientationchange",
      reposition
    );

    let observer = null;

    if (
      typeof ResizeObserver !== "undefined" &&
      popupRef.current
    ) {
      observer = new ResizeObserver(reposition);
      observer.observe(popupRef.current);
    }

    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener(
        "orientationchange",
        reposition
      );

      observer?.disconnect();
    };
  }, [active, position, popupRef]);

  return position;
}
