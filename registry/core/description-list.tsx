"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const layouts = {
  rows: {
    list: "@container border-divider [--label:9rem] not-first:border-t *:not-first:border-t",
    item: "@sm:grid-cols-[var(--label)_minmax(0,1fr)_auto]",
    label: "ps-5 pe-4 pt-2.5 @sm:border-e @sm:border-divider @sm:py-3",
    value: "col-start-1 ps-5 pe-4 pb-2.5 @sm:col-start-2 @sm:py-3 @sm:ps-4",
    action: "col-start-2 row-span-2 row-start-1 self-center pe-2.5 @sm:col-start-3 @sm:row-span-1",
  },
  summary: {
    list: "grid gap-2 px-5 py-4 tabular-nums",
    item: "gap-x-4",
    label: "",
    // Nothing names its column, so that `grid-cols-1` on an item puts the value below the name.
    value: "text-end [.grid-cols-1>&]:text-start",
    action: "-me-2 flex h-lh items-center [.grid-cols-1>&]:-ms-2",
  },
  columns: {
    list: "grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-x-6 gap-y-4",
    item: "content-start",
    label: "text-sm",
    value: "col-start-1",
    action: "col-start-2 row-span-2 row-start-1 self-center",
  },
  // Each cell draws its end and lower line. The list clips the ones along its edge.
  cells: {
    list: "grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] overflow-clip border-divider not-first:border-t",
    item: "-me-(--dot) -mb-(--dot) content-start border-e border-b px-5 py-3",
    label: "text-sm",
    value: "col-start-1",
    action: "col-start-2 row-span-2 row-start-1 -me-2 self-center",
  },
};

const LayoutContext = React.createContext<keyof typeof layouts>("rows");

export type DescriptionListProps = React.ComponentProps<"dl"> & {
  /**
   * `rows` puts the name beside the value; set `--label` to change the width of the names.
   * `summary` puts them at both ends of a line, for amounts. `columns` and `cells` put the name above the value.
   */
  layout?: keyof typeof layouts;
  /** Draws an outline around the list. Leave it off inside a card. */
  framed?: boolean;
};

export function DescriptionList({ layout = "rows", framed = false, className, ...props }: DescriptionListProps) {
  return (
    <LayoutContext value={layout}>
      <dl
        className={cn(
          "w-full min-w-0",
          layouts[layout].list,
          framed && "frame rounded-xl border border-border bg-card",
          className,
        )}
        {...props}
      />
    </LayoutContext>
  );
}

export type DescriptionItemProps = React.ComponentProps<"div"> & {
  label: React.ReactNode;
  /** A small button or link that belongs to this value. */
  action?: React.ReactNode;
  /** Sets the line apart as the result of the ones above it. */
  total?: boolean;
};

/** One name and its value. */
export function DescriptionItem({ label, action, total, className, children, ...props }: DescriptionItemProps) {
  const name = React.use(LayoutContext);
  const layout = layouts[name];
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] border-divider",
        name === "summary" && action && "grid-cols-[minmax(0,1fr)_auto_auto]",
        layout.item,
        total && "mt-1 border-t pt-3 text-base font-semibold",
        className,
      )}
      {...props}
    >
      <dt className={cn(!total && "text-muted-foreground", layout.label)}>{label}</dt>
      <dd className={cn("min-w-0 wrap-anywhere", layout.value)}>{children}</dd>
      {action && <dd className={layout.action}>{action}</dd>}
    </div>
  );
}
