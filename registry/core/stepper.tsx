"use client";

import * as React from "react";
import { Check, ExclamationMark } from "@phosphor-icons/react";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type Step = {
  value: string;
  title: string;
  description?: React.ReactNode;
  /** Left out, steps before the current one are done and steps after it are upcoming. */
  status?: "done" | "upcoming" | "error";
  /** Shown under the step while it is the current one. Only for `orientation="vertical"`. */
  content?: React.ReactNode;
};

export type StepperProps = Omit<React.ComponentProps<"nav">, "children"> & {
  steps: Step[];
  /** The current step. After the last step, pass a value that is not in the list to mark all as done. */
  value: string;
  /** Lets people go back to steps that are done or have an error. */
  onValueChange?: (value: string) => void;
  /** Upcoming steps can be opened too. */
  anyOrder?: boolean;
  orientation?: "horizontal" | "vertical";
  /** `current`, `done`, `upcoming` and `error` say the state of a step to screen readers. */
  labels?: Partial<typeof words>;
};

const marks = {
  current: "border-primary bg-primary text-primary-foreground",
  done: "border-primary text-link",
  upcoming: "border-input text-muted-foreground",
  error: "border-destructive text-destructive",
};

const words = {
  steps: "Steps",
  place: "{step} of {count}",
  current: "",
  done: "done",
  upcoming: "",
  error: "needs attention",
};

/** The steps of one task in order. In a narrow container the current step keeps its title and the others their marks. */
export function Stepper({
  steps,
  value,
  onValueChange,
  anyOrder = false,
  orientation = "horizontal",
  labels,
  className,
  ...props
}: StepperProps) {
  const text = useTexts(words, labels);
  const across = orientation === "horizontal";
  // More marks than this leave no room for the title in a narrow container.
  const crowded = across && steps.length > 4;
  const found = steps.findIndex((step) => step.value === value);
  const position = found === -1 ? steps.length : found;
  // The step that keeps its title in a narrow container. Once all are done, that is the last one.
  const titled = Math.min(position, steps.length - 1);
  return (
    <nav aria-label={text.steps} className={cn("@container w-full min-w-0", className)} {...props}>
      <ol
        className={cn(
          "flex frame rounded-xl border border-border bg-card [--corner:calc(var(--radius)+3px)] [--ring-corner:calc(var(--radius)+4px)]",
          !across && "flex-col",
        )}
      >
        {steps.map((step, index) => {
          const current = index === position;
          const status = step.status ?? (index < position ? "done" : "upcoming");
          const look = current && status !== "error" ? "current" : status;
          const open = onValueChange && !current && (anyOrder || status !== "upcoming");
          const Cell = open ? "button" : "div";
          const content = !across && current && step.content;
          return (
            <li
              key={step.value}
              aria-current={current ? "step" : undefined}
              data-titled={index === titled || undefined}
              className={cn(
                "flex min-w-0 border-divider",
                across
                  ? "not-first:border-s @max-2xl:not-data-titled:shrink-0 @max-2xl:data-titled:flex-1 @2xl:flex-1"
                  : "flex-col not-first:border-t",
                crowded &&
                  "@max-2xl:not-data-titled:hidden @max-2xl:data-titled:border-s-0 @max-2xl:*:rounded-(--corner)",
              )}
            >
              <Cell
                {...(open && { type: "button" as const, onClick: () => onValueChange(step.value) })}
                className={cn(
                  "focus-seam relative flex min-w-0 flex-1 gap-3 px-4 py-3 text-start transition-[background-color] duration-140 after:absolute",
                  across
                    ? "items-center [li:first-child>&]:rounded-s-(--corner) [li:first-child>&]:after:rounded-s-(--ring-corner) [li:last-child>&]:rounded-e-(--corner) [li:last-child>&]:after:rounded-e-(--ring-corner)"
                    : "[li:first-child>&]:rounded-t-(--corner) [li:first-child>&]:after:rounded-t-(--ring-corner) [li:last-child>&]:rounded-b-(--corner) [li:last-child>&]:after:rounded-b-(--ring-corner)",
                  across && index !== titled && "@max-2xl:px-2.5",
                  current && !content && "bg-muted",
                  open && "cursor-pointer hover:bg-accent active:bg-accent-press",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-6.5 shrink-0 place-items-center rounded-md border text-sm font-semibold tabular-nums",
                    marks[look],
                  )}
                >
                  {look === "done" ? (
                    <Check weight="bold" className="size-3.5" />
                  ) : look === "error" ? (
                    <ExclamationMark weight="bold" className="size-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    "min-w-0",
                    !step.description && "self-center",
                    across && index !== titled && "@max-2xl:sr-only",
                  )}
                >
                  <span
                    className={cn("block font-semibold", !current && "text-muted-foreground", across && "truncate")}
                  >
                    {step.title}
                    {text[look] && <span className="sr-only">, {text[look]}</span>}
                  </span>
                  {step.description && (
                    <span
                      className={cn(
                        "block text-sm",
                        across && "truncate",
                        status === "error" ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {step.description}
                    </span>
                  )}
                </span>
                {crowded && index === titled && (
                  <span className="ms-auto shrink-0 ps-2 text-sm text-muted-foreground tabular-nums @2xl:hidden">
                    {fill(text.place, { step: index + 1, count: steps.length })}
                  </span>
                )}
              </Cell>
              {content && <div className="px-4 pt-1 pb-4.5 sm:ps-13.5">{content}</div>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
