"use client";

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useTrayFade } from "@/components/elegance/tray-fade";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

export function Tabs({ className, ...props }: WithClass<BaseTabs.Root.Props>) {
  return (
    <BaseTabs.Root
      className={cn(
        "flex min-w-0 flex-col gap-4 data-[orientation=vertical]:flex-row data-[orientation=vertical]:gap-6",
        className,
      )}
      {...props}
    />
  );
}

/** The list scrolls sideways when the tabs do not fit. */
export function TabsList({ className, ref, ...props }: WithClass<BaseTabs.List.Props>) {
  return (
    <BaseTabs.List
      ref={useTrayFade(ref)}
      className={cn(
        "tray tray-scroll h-10 shrink-0 data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: WithClass<BaseTabs.Tab.Props>) {
  return (
    <BaseTabs.Tab
      className={cn(
        "tile h-full shrink-0 px-3 text-[0.9375rem] data-[orientation=vertical]:h-8 data-[orientation=vertical]:justify-start [&>svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}

/** A number beside a tab's label. */
export function TabsCount({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span className={cn("text-[0.8125rem] font-medium text-muted-foreground tabular-nums", className)} {...props} />
  );
}

export function TabsContent({ className, ...props }: WithClass<BaseTabs.Panel.Props>) {
  return <BaseTabs.Panel className={cn("focus-ring min-w-0 flex-1 rounded-sm", className)} {...props} />;
}
