"use client";

import * as React from "react";

/** The distance over which a fade reaches its full strength. */
const REACH = 24;

function follow(tray: HTMLElement) {
  const strength = (hidden: number) => String(Math.max(0, Math.min(1, (hidden - 1) / REACH)));
  const update = () => {
    const passed = Math.abs(tray.scrollLeft);
    tray.style.setProperty("--tray-start", strength(passed));
    tray.style.setProperty("--tray-end", strength(tray.scrollWidth - tray.clientWidth - passed));
  };
  const sizes = new ResizeObserver(update);
  const watch = () => [tray, ...tray.children].forEach((part) => sizes.observe(part));
  const tiles = new MutationObserver(watch);
  tiles.observe(tray, { childList: true });
  tray.addEventListener("scroll", update, { passive: true });
  watch();
  return () => {
    sizes.disconnect();
    tiles.disconnect();
    tray.removeEventListener("scroll", update);
  };
}

/**
 * The `ref` of an element with `tray-scroll`. It draws the fades at its ends in browsers whose styles cannot follow a
 * scroll position, and does nothing in the others.
 */
export function useTrayFade<Tray extends HTMLElement>(ref?: React.Ref<Tray>) {
  return React.useCallback(
    (tray: Tray) => {
      const release = typeof ref === "function" ? (ref(tray) ?? (() => ref(null))) : undefined;
      if (ref && typeof ref === "object") ref.current = tray;
      const stop = CSS.supports("animation-timeline: scroll()") ? undefined : follow(tray);
      return () => {
        stop?.();
        release?.();
        if (ref && typeof ref === "object") ref.current = null;
      };
    },
    [ref],
  );
}
