"use client";

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { CaretDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

// --top and --bottom are the outer corners of the group.
const variants = {
  framed:
    "frame rounded-xl border border-border bg-card [--bottom:calc(var(--radius)+3px)] [--top:calc(var(--radius)+3px)]",
  divided:
    "border-divider [--bottom:0px] [--top:0px] not-first:border-t first:[--top:calc(var(--radius)+3px)] last:[--bottom:calc(var(--radius)+3px)]",
};

export type AccordionProps = WithClass<BaseAccordion.Root.Props<string>> & {
  /** `framed` draws one outline around all sections. `divided` keeps only the lines, for use inside a card. */
  variant?: keyof typeof variants;
};

/** One section is open at a time. Pass `multiple` for several. The browser's page search finds text in closed ones. */
export function Accordion({ variant = "framed", className, ...props }: AccordionProps) {
  return (
    <BaseAccordion.Root
      hiddenUntilFound
      className={cn("flex w-full min-w-0 flex-col", variants[variant], className)}
      {...props}
    />
  );
}

export function AccordionItem({ className, ...props }: WithClass<BaseAccordion.Item.Props>) {
  return (
    <BaseAccordion.Item
      className={cn(
        "border-divider [--b:0px] [--t:0px] not-first:border-t first:[--t:var(--top)] last:not-data-open:[--b:var(--bottom)]",
        className,
      )}
      {...props}
    />
  );
}

export type AccordionTriggerProps = WithClass<BaseAccordion.Trigger.Props> & {
  /** Shown before the caret, such as what is chosen in the section. */
  detail?: React.ReactNode;
  /** Level of the heading around the button. */
  level?: 2 | 3 | 4 | 5;
};

export function AccordionTrigger({ detail, level = 3, className, children, ...props }: AccordionTriggerProps) {
  const Heading = `h${level}` as const;
  return (
    <BaseAccordion.Header render={<Heading />}>
      <BaseAccordion.Trigger
        className={cn(
          "group focus-seam relative flex min-h-12 w-full cursor-pointer items-center gap-4 px-5 py-3 text-start transition-[background-color] duration-140",
          "rounded-t-(--t) rounded-b-(--b) after:absolute after:rounded-t-[calc(var(--t)+1px)] after:rounded-b-[calc(var(--b)+1px)]",
          "not-data-disabled:hover:bg-accent not-data-disabled:active:bg-accent-press data-disabled:cursor-not-allowed data-disabled:opacity-45",
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1 font-semibold text-pretty">{children}</span>
        {detail && <span className="max-w-1/2 truncate text-sm text-muted-foreground">{detail}</span>}
        <CaretDown
          weight="bold"
          className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-160 ease-out group-data-panel-open:rotate-180 motion-reduce:transition-none"
        />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export function AccordionContent({ className, children, ...props }: WithClass<BaseAccordion.Panel.Props>) {
  return (
    <BaseAccordion.Panel
      className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-160 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn("px-5 pt-1 pb-4.5 text-pretty text-muted-foreground", className)}>{children}</div>
    </BaseAccordion.Panel>
  );
}
