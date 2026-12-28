"use client";

import * as React from "react";

/**
 * For a panel that opens on hover and on click. A click on the trigger of a panel that hover has opened keeps it open,
 * and the next click closes it. Call the result with every change. It returns true when it stopped the change.
 */
export function useHoverPress() {
  const byHover = React.useRef(false);
  return React.useCallback((open: boolean, details: { reason: string; cancel: () => void }) => {
    if (open) byHover.current = details.reason === "trigger-hover";
    else if (byHover.current && details.reason === "trigger-press") {
      byHover.current = false;
      details.cancel();
      return true;
    }
    return false;
  }, []);
}
