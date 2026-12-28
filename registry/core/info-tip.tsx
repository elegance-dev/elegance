"use client";

import * as React from "react";
import { Info } from "@phosphor-icons/react";
import { Popover, PopoverContent, PopoverTrigger, type PopoverContentProps } from "@/components/elegance/popover";
import { cn } from "@/lib/utils";

export type InfoTipProps = Pick<PopoverContentProps, "align" | "side"> & {
  /** Names the button and its note, such as "About net revenue". */
  label: string;
  /** The note. Keep it to a sentence or two. It may hold a link. */
  children: React.ReactNode;
  className?: string;
};

/** A small button beside a term. The note opens on hover, click, tap and Enter. */
export function InfoTip({ label, align = "center", side = "top", children, className }: InfoTipProps) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        closeDelay={150}
        aria-label={label}
        className={cn(
          "focus-ring relative inline-grid size-5 shrink-0 cursor-pointer place-items-center rounded-sm align-[-0.25em] text-muted-foreground transition-colors duration-140 before:absolute before:-inset-2 hover:text-foreground",
          "aria-expanded:bg-transparent aria-expanded:text-foreground aria-expanded:hover:bg-transparent",
          className,
        )}
      >
        <Info className="size-4" aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        detached
        align={align}
        side={side}
        aria-label={label}
        className="w-fit max-w-64 px-3 py-2.5 text-sm text-pretty"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
