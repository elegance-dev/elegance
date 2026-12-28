"use client";

import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { useTrayFade } from "@/components/elegance/tray-fade";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

/** One contained group. It scrolls sideways where it has no room. Pass `multiple` to allow several pressed items. */
export function ToggleGroup<Value extends string>({
  className,
  ref,
  ...props
}: WithClass<BaseToggleGroup.Props<Value>>) {
  return (
    <BaseToggleGroup
      ref={useTrayFade(ref)}
      className={cn(
        "tray tray-scroll h-10",
        "data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

/** Give icon-only items an `aria-label`. */
export function ToggleGroupItem<Value extends string>({ className, ...props }: WithClass<BaseToggle.Props<Value>>) {
  return (
    <BaseToggle
      className={cn(
        "tile h-full min-w-8.5 shrink-0 px-2 text-[0.9375rem] data-[orientation=vertical]:h-8 [&>svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}
