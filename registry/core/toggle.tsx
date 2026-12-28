"use client";

import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { Tooltip } from "@/components/elegance/tooltip";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-8 min-w-8 px-2.5 text-sm [&_svg]:size-4",
  md: "h-10 min-w-10 px-3.5 text-[0.9375rem] [&_svg]:size-4.5",
};

export type ToggleProps = Omit<BaseToggle.Props<string>, "className"> & {
  className?: string;
  /** Names a toggle that shows only an icon, and shows as its tooltip. */
  label?: string;
  size?: keyof typeof sizes;
};

/** One setting that is on or off. The words stay the same in both states. Use `ToggleGroup` for several. */
export function Toggle({ label, size = "md", className, children, ...props }: ToggleProps) {
  const toggle = (
    <BaseToggle
      aria-label={label}
      className={cn(
        "focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-[0.4375rem] rounded-lg border border-input bg-card font-[550] whitespace-nowrap text-muted-foreground transition-[background-color,border-color,color] duration-140 select-none",
        "not-data-disabled:hover:bg-accent not-data-disabled:hover:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45",
        "data-pressed:border-mark data-pressed:bg-accent-press data-pressed:text-foreground data-pressed:not-data-disabled:hover:bg-accent-press forced-colors:data-pressed:outline-2",
        sizes[size],
        label && "px-0",
        className,
      )}
      {...props}
    >
      {children}
    </BaseToggle>
  );
  return label ? <Tooltip content={label}>{toggle}</Tooltip> : toggle;
}
