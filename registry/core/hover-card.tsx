"use client";

import * as React from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cn } from "@/lib/utils";

export const HoverCard = BasePreviewCard.Root;

/**
 * A link that shows a preview on hover and keyboard focus. Touch screens follow the link instead,
 * so the page behind it should hold the same facts.
 */
export function HoverCardTrigger({
  className,
  delay = 120,
  closeDelay = 200,
  ...props
}: Omit<BasePreviewCard.Trigger.Props, "className"> & { className?: string }) {
  return (
    <BasePreviewCard.Trigger
      delay={delay}
      closeDelay={closeDelay}
      className={cn(
        "focus-ring rounded-sm font-medium underline decoration-input underline-offset-4 transition-[text-decoration-color] duration-140 hover:decoration-foreground data-popup-open:decoration-foreground",
        className,
      )}
      {...props}
    />
  );
}

export type HoverCardContentProps = Omit<BasePreviewCard.Popup.Props, "className"> &
  Pick<BasePreviewCard.Positioner.Props, "align" | "side"> & { className?: string };

export function HoverCardContent({ align = "start", side = "bottom", className, ...props }: HoverCardContentProps) {
  return (
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner
        align={align}
        side={side}
        sideOffset={6}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <BasePreviewCard.Popup
          className={cn(
            "panel w-72 max-w-(--available-width) overflow-clip p-4 text-[0.9375rem] transition-opacity duration-130 data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        />
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  );
}
