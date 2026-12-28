"use client";

import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { CaretDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

export const Collapsible = BaseCollapsible.Root;

export type CollapsibleTriggerProps = WithClass<BaseCollapsible.Trigger.Props> & {
  /** Takes the place of the label while the part is open. */
  openLabel?: React.ReactNode;
};

/** A line of text with a caret. Pass `render` to use a button of your own. */
export function CollapsibleTrigger({ openLabel, className, children, render, ...props }: CollapsibleTriggerProps) {
  return (
    <BaseCollapsible.Trigger
      render={render}
      className={cn(
        !render &&
          "group/trigger focus-ring inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm text-start font-semibold data-disabled:cursor-not-allowed data-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      {render ? (
        children
      ) : (
        <>
          <span className={cn(openLabel && "group-data-panel-open/trigger:hidden")}>{children}</span>
          {openLabel && <span className="hidden group-data-panel-open/trigger:inline">{openLabel}</span>}
          <CaretDown
            weight="bold"
            className="size-3.5 shrink-0 text-muted-foreground transition-[rotate,color] duration-160 ease-out group-hover/trigger:text-foreground group-data-panel-open/trigger:rotate-180 motion-reduce:transition-none"
          />
        </>
      )}
    </BaseCollapsible.Trigger>
  );
}

/** Text in a closed part is still found by the browser's page search. */
export function CollapsibleContent({ className, children, ...props }: WithClass<BaseCollapsible.Panel.Props>) {
  return (
    <BaseCollapsible.Panel
      hiddenUntilFound
      className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-160 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={className}>{children}</div>
    </BaseCollapsible.Panel>
  );
}
