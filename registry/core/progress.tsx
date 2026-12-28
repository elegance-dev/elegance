"use client";

import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

/** Rounded down, so 100% always means done. */
export function formatPercent(value: number, max = 100, locale = "en-US") {
  const part = Math.floor(Math.min(1, Math.max(0, value / max)) * 100 + 1e-9);
  return new Intl.NumberFormat(locale, { style: "percent" }).format(part / 100);
}

export type ProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Leave it out, or pass null, while the total is not known. */
  value?: number | null;
  max?: number;
  /** What is happening. Pass `aria-label` in its place when text nearby already says it. */
  label?: React.ReactNode;
  /** The amount in words, such as "12 of 48 photos". A percentage takes its place when a total is known. */
  valueText?: string;
  /** Read by screen readers while the total is not known. */
  busyText?: string;
  /** A line below, such as the time left. */
  note?: React.ReactNode;
  /** `edge` is square and thin, to run along the edge of a frame in place of a divider. */
  variant?: "line" | "edge";
  locale?: string;
};

/** How far a task is. It moves by itself while the total is not known. */
export function Progress({
  value = null,
  max = 100,
  label,
  valueText,
  busyText: ownBusyText,
  note,
  variant = "line",
  locale = "en-US",
  className,
  ...props
}: ProgressProps) {
  const busyText = useText("In progress", ownBusyText);
  const line = variant === "line";
  const text = valueText ?? (value === null ? "" : formatPercent(value, max, locale));
  return (
    <BaseProgress.Root
      value={value}
      max={max}
      getAriaValueText={() => text || busyText}
      className={cn("grid w-full min-w-0 gap-1.5", className)}
      {...props}
    >
      {label && (
        <div className="flex items-baseline justify-between gap-4">
          <BaseProgress.Label className="min-w-0 font-medium">{label}</BaseProgress.Label>
          {text && (
            <span aria-hidden className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {text}
            </span>
          )}
        </div>
      )}
      <BaseProgress.Track className={cn("relative overflow-clip bg-divider", line ? "h-1.5 rounded-full" : "h-0.75")}>
        <BaseProgress.Indicator
          className={cn(
            line && "rounded-full",
            "bg-primary transition-[width] duration-180 ease-out motion-reduce:transition-none",
            value === null &&
              "absolute inset-y-0 w-2/5 animate-[progress-slide_1.7s_ease-in-out_infinite] motion-reduce:start-[30%] motion-reduce:animate-none rtl:[animation-direction:reverse]",
          )}
        />
      </BaseProgress.Track>
      {value === null && (
        <style href="elegance-progress" precedence="default">
          {"@keyframes progress-slide { from { transform: translateX(-100%) } to { transform: translateX(250%) } }"}
        </style>
      )}
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </BaseProgress.Root>
  );
}
