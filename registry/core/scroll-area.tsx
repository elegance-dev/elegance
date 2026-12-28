"use client";

import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@/lib/utils";

// The mask grows with the distance to each edge, so the first and last pixels are never faded at rest.
const fades = {
  vertical:
    "mask-linear-[to_bottom,transparent_0,black_min(1.5rem,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(1.5rem,var(--scroll-area-overflow-y-end,1.5rem))),transparent_100%]",
  horizontal:
    "mask-linear-[to_right,transparent_0,black_min(1.5rem,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(1.5rem,var(--scroll-area-overflow-x-end,1.5rem))),transparent_100%] rtl:mask-linear-[to_left,transparent_0,black_min(1.5rem,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(1.5rem,var(--scroll-area-overflow-x-end,1.5rem))),transparent_100%]",
  both: "",
};

export type ScrollAreaProps = Omit<BaseScrollArea.Root.Props, "className"> & {
  className?: string;
  /** Names the area for screen readers. */
  "aria-label"?: string;
  orientation?: keyof typeof fades;
  /** Softens the edges where there is more to see. It applies to one direction only. */
  fade?: boolean;
  viewportRef?: React.Ref<HTMLDivElement>;
};

/** Give it a height, or a `max-h-*`. The bar shows while the pointer is over the area or it scrolls. */
export function ScrollArea({
  "aria-label": label,
  orientation = "vertical",
  fade = true,
  viewportRef,
  className,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root
      className={cn(
        "relative isolate flex min-h-0 min-w-0 flex-col after:pointer-events-none after:absolute after:inset-0 after:z-2 after:hidden after:rounded-[inherit] after:border-2 after:border-ring has-[>:first-child:focus-visible]:after:block",
        className,
      )}
      {...props}
    >
      <BaseScrollArea.Viewport
        ref={viewportRef}
        role={label ? "region" : undefined}
        aria-label={label}
        className={cn(
          "min-h-0 min-w-0 flex-auto overscroll-contain rounded-[inherit] outline-none",
          fade && fades[orientation],
        )}
      >
        <BaseScrollArea.Content style={orientation === "vertical" ? { minWidth: 0 } : undefined}>
          {children}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {orientation !== "horizontal" && <ScrollBar />}
      {orientation !== "vertical" && <ScrollBar orientation="horizontal" />}
      {orientation === "both" && <BaseScrollArea.Corner />}
    </BaseScrollArea.Root>
  );
}

function ScrollBar(props: BaseScrollArea.Scrollbar.Props) {
  return (
    <BaseScrollArea.Scrollbar
      className="pointer-events-none z-1 flex p-0.75 opacity-0 transition-opacity duration-140 data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0 data-[orientation=horizontal]:h-3 data-[orientation=vertical]:w-3"
      {...props}
    >
      <BaseScrollArea.Thumb className="rounded-full bg-input transition-[background-color] duration-140 hover:bg-mark active:bg-mark data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
    </BaseScrollArea.Scrollbar>
  );
}
