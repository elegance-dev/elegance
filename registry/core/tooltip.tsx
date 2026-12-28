"use client";

import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "@/lib/utils";

/** How long the pointer rests on an element before its tooltip shows, in milliseconds. */
const DelayContext = React.createContext(80);

/** Place one near the root of the app. Moving between tooltips then skips the delay. */
export function TooltipProvider({ delay = 80, ...props }: BaseTooltip.Provider.Props) {
  return (
    <DelayContext value={delay}>
      <BaseTooltip.Provider delay={delay} {...props} />
    </DelayContext>
  );
}

export type TooltipProps = Pick<BaseTooltip.Positioner.Props, "side" | "align" | "sideOffset"> & {
  /** The element that shows the tooltip on hover and keyboard focus. */
  children: React.ReactElement<Record<string, unknown>>;
  content: React.ReactNode;
  /** A second, quieter line. */
  detail?: React.ReactNode;
  /** How long the pointer rests on the element first, in milliseconds. The provider sets it for all. */
  delay?: number;
  /** Keeps the element and shows no tooltip, for example while its label is visible. */
  disabled?: boolean;
  /** Shows it without pointer or focus while it is true, for a short message. */
  open?: boolean;
  className?: string;
};

export function Tooltip({
  children,
  content,
  detail,
  side = "top",
  align = "center",
  sideOffset = 7,
  delay,
  disabled,
  open,
  className,
}: TooltipProps) {
  const [pointed, setPointed] = React.useState(false);
  const usualDelay = React.useContext(DelayContext);
  return (
    <BaseTooltip.Root
      disabled={disabled}
      open={open === undefined ? undefined : open || pointed}
      onOpenChange={(next, details) => {
        // The panel of the element says more than its tooltip.
        if (next && details.trigger?.getAttribute("aria-expanded") === "true") return details.cancel();
        setPointed(next);
        // Escape hides the tooltip and still closes the dialog around it.
        if (details.reason === "escape-key") details.allowPropagation();
      }}
    >
      <BaseTooltip.Trigger delay={delay ?? usualDelay} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} align={align} sideOffset={sideOffset} collisionPadding={8} className="z-60">
          <BaseTooltip.Popup
            className={cn(
              "max-w-64 rounded-lg bg-tooltip px-2.25 py-1 text-center text-[0.8125rem] font-medium text-balance text-tooltip-foreground transition-opacity duration-120 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:opacity-0 motion-reduce:transition-none",
              className,
            )}
          >
            {content}
            {detail && <span className="block text-xs font-normal opacity-80">{detail}</span>}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
