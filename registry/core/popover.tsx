"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { useHoverPress } from "@/components/elegance/hover-press";
import { cellStep, Joint, step } from "@/components/elegance/joined";
import { cn } from "@/lib/utils";

export function Popover<Payload>({ onOpenChange, ...props }: BasePopover.Root.Props<Payload>) {
  const stays = useHoverPress();
  return (
    <BasePopover.Root
      onOpenChange={(open, details) => {
        if (!stays(open, details)) onOpenChange?.(open, details);
      }}
      {...props}
    />
  );
}

export const PopoverClose = BasePopover.Close;

/** Pass `render` to use a button of your own, and `openOnHover` to open without a click. */
export function PopoverTrigger({
  className,
  delay = 40,
  closeDelay = 120,
  ...props
}: Omit<BasePopover.Trigger.Props, "className"> & { className?: string }) {
  return (
    <BasePopover.Trigger
      delay={delay}
      closeDelay={closeDelay}
      className={cn(
        // An open tooltip on the trigger also sets `data-popup-open`.
        "aria-expanded:border-open aria-expanded:bg-popover aria-expanded:transition-none aria-expanded:outline-none aria-expanded:hover:bg-popover",
        className,
      )}
      {...props}
    />
  );
}

export type PopoverContentProps = Omit<BasePopover.Popup.Props, "className"> &
  Pick<BasePopover.Positioner.Props, "align" | "side" | "anchor"> & {
    className?: string;
    /** For a trigger that shares its lines with a frame, such as a button in an `ActionBar`. */
    cell?: boolean;
    /** Leaves a gap between the trigger and the panel. For a word in a text, or an object on a canvas. */
    detached?: boolean;
  };

export function PopoverContent({
  align = "start",
  side = "bottom",
  anchor,
  detached = false,
  cell = false,
  className,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        {...(cell && !detached ? cellStep : step)}
        align={align}
        side={side}
        anchor={anchor}
        {...(detached && { sideOffset: 6 })}
        className={cn("z-50 outline-none", !detached && "pointer-events-none")}
      >
        <BasePopover.Popup
          className={cn(
            detached
              ? "panel max-w-(--available-width) transition-opacity duration-130 data-ending-style:opacity-0 data-starting-style:opacity-0"
              : "panel-step",
          )}
          {...props}
        >
          {!detached && (
            <BasePopover.Arrow render={(line, { open }) => <Joint {...line} {...{ open, anchor, cell }} />} />
          )}
          <div className={cn("frame-lg w-72 max-w-full text-[0.9375rem]", className)}>{children}</div>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

/** The padded part of the panel. Follow it with an `ActionBar corner="lg"` to join actions to the lower edge. */
export function PopoverBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid gap-3 p-4", className)} {...props} />;
}

export function PopoverTitle({
  className,
  ...props
}: Omit<BasePopover.Title.Props, "className"> & { className?: string }) {
  return <BasePopover.Title className={cn("font-semibold", className)} {...props} />;
}

export function PopoverDescription({
  className,
  ...props
}: Omit<BasePopover.Description.Props, "className"> & { className?: string }) {
  return <BasePopover.Description className={cn("text-muted-foreground", className)} {...props} />;
}
