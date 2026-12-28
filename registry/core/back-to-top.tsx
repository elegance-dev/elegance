"use client";

import * as React from "react";
import { ArrowUp } from "@phosphor-icons/react";
import { IconButton, type IconButtonProps } from "@/components/elegance/icon-button";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type BackToTopProps = Omit<IconButtonProps, "label" | "children"> & {
  label?: string;
  /** The element that scrolls. Leave it out for the page. Place the button next to it, inside a `relative` parent. */
  target?: React.RefObject<HTMLElement | null>;
  /** How far to scroll, in pixels, before the button appears. */
  after?: number;
};

/** Scrolls to the top and moves the keyboard there too. */
export function BackToTop({ label: ownLabel, target, after = 600, className, ...props }: BackToTopProps) {
  const label = useText("Back to top", ownLabel);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const area = target ? target.current : window;
    if (!area) return;
    const update = () => setShown((area instanceof Window ? area.scrollY : area.scrollTop) > after);
    update();
    area.addEventListener("scroll", update, { passive: true });
    return () => area.removeEventListener("scroll", update);
  }, [target, after]);

  const goUp = () => {
    const start = target?.current ?? document.body;
    if (!start.hasAttribute("tabindex")) {
      start.tabIndex = -1;
      start.style.outline = "none";
    }
    start.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (target?.current ?? window).scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" });
  };

  return (
    <IconButton
      label={label}
      variant="secondary"
      onClick={goUp}
      className={cn(
        "end-4 bottom-4 z-30 shadow-panel transition-[background-color,opacity,visibility] motion-reduce:transition-none",
        target ? "absolute" : "fixed",
        !shown && "invisible opacity-0",
        className,
      )}
      {...props}
    >
      <ArrowUp weight="bold" className="size-4" />
    </IconButton>
  );
}
