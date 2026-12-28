"use client";

import * as React from "react";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { ToneIcon, type Tone } from "@/components/elegance/alert";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type MeterLevel = {
  /** The share of the limit where this level starts, from 0 to 1. */
  from: number;
  tone?: Exclude<Tone, "neutral">;
  /** Says what the color means, such as "Nearly full". */
  text?: string;
};

const meterWords = { amount: "{value} of {max}", nearlyFull: "Nearly full", full: "Full" };

const fills = { success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" };

export type MeterProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** May be above `max`. The line is then full and the text keeps the real amount. */
  value: number;
  max?: number;
  /** Pass `aria-label` in its place when text nearby already names the amount. */
  label?: React.ReactNode;
  /** Applied to the amount and the limit, such as `{ style: "unit", unit: "gigabyte" }`. */
  format?: Intl.NumberFormatOptions;
  /** Replaces the text "8 GB of 10 GB". */
  valueText?: string;
  /** Where the line changes its color and what that means. The highest level that is reached counts. */
  levels?: MeterLevel[];
  /** A line below, such as when the amount starts again. */
  note?: React.ReactNode;
  locale?: string;
};

/** How much of a limit is used, or how much of a supply is left. */
export function Meter({
  value,
  max = 100,
  label,
  format,
  valueText,
  levels,
  note,
  locale = "en-US",
  className,
  ...props
}: MeterProps) {
  const words = useTexts(meterWords);
  const usage: MeterLevel[] = [
    { from: 0.8, tone: "warning", text: words.nearlyFull },
    { from: 1, tone: "destructive", text: words.full },
  ];
  const number = new Intl.NumberFormat(locale, format);
  const text = fill(valueText ?? words.amount, { value: number.format(value), max: number.format(max) });
  const level = (levels ?? usage).filter((entry) => value >= entry.from * max).sort((a, b) => b.from - a.from)[0];
  return (
    <BaseMeter.Root
      value={Math.min(max, Math.max(0, value))}
      max={max}
      getAriaValueText={() => (level?.text ? `${text}, ${level.text}` : text)}
      className={cn("grid w-full min-w-0 gap-1.5", className)}
      {...props}
    >
      {label && (
        <div className="flex items-baseline justify-between gap-4">
          <BaseMeter.Label className="min-w-0 font-medium">{label}</BaseMeter.Label>
          <span aria-hidden className="shrink-0 text-sm text-muted-foreground tabular-nums">
            {text}
          </span>
        </div>
      )}
      <BaseMeter.Track className="h-1.5 overflow-clip rounded-full bg-divider">
        <BaseMeter.Indicator
          className={cn(
            "rounded-full transition-[width] duration-180 ease-out motion-reduce:transition-none",
            level?.tone ? fills[level.tone] : "bg-primary",
          )}
        />
      </BaseMeter.Track>
      {(level?.text || note) && (
        <p className="flex flex-wrap gap-x-3 text-sm">
          {level?.text && (
            <span aria-hidden className="inline-flex gap-1.5">
              {level.tone && <ToneIcon tone={level.tone} className="mt-0.5 size-4" />}
              {level.text}
            </span>
          )}
          {note && <span className="text-muted-foreground">{note}</span>}
        </p>
      )}
    </BaseMeter.Root>
  );
}
