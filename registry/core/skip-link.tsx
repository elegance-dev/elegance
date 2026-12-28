"use client";

import * as React from "react";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type SkipLinkProps = Omit<React.ComponentProps<"a">, "href"> & {
  /** The id of the main content, with a leading `#`. */
  href?: `#${string}`;
};

/** Place it first in the body. It shows when it gets keyboard focus, and moves the focus past the header and menus. */
export function SkipLink({ href = "#content", className, children: ownChildren, onClick, ...props }: SkipLinkProps) {
  const children = useText("Skip to content", ownChildren);
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        const target = document.getElementById(href.slice(1));
        if (!target || event.defaultPrevented) return;
        // Browsers scroll to the target, but only a focusable element also becomes the start of the next Tab.
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus();
      }}
      className={cn(
        "fixed start-3 top-3 z-70 inline-flex h-10 items-center rounded-lg border border-input bg-card px-4 font-semibold text-card-foreground shadow-panel outline-2 outline-offset-2 outline-ring not-focus-visible:sr-only",
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}
