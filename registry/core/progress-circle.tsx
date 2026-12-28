"use client";

import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { formatPercent } from "@/components/elegance/progress";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { box: "size-5", stroke: 14, text: "" },
  md: { box: "size-12", stroke: 9, text: "text-xs font-semibold" },
  lg: { box: "size-32", stroke: 7, text: "text-2xl font-semibold tracking-tight" },
};

export type ProgressCircleProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Leave it out, or pass null, while the total is not known. */
  value?: number | null;
  max?: number;
  /** Says what is happening. It is read by screen readers and not shown. */
  label: string;
  /** The amount in words for screen readers, such as "12 of 48 photos". */
  valueText?: string;
  /** Read by screen readers while the total is not known. */
  busyText?: string;
  /** `sm` fits in a line of text and stays empty. */
  size?: keyof typeof sizes;
  locale?: string;
  /** Takes the place of the percentage in the middle. */
  children?: React.ReactNode;
};

/** How far a task is, as a ring. It turns while the total is not known. */
export function ProgressCircle({
  value = null,
  max = 100,
  label,
  valueText,
  busyText: ownBusyText,
  size = "md",
  locale = "en-US",
  className,
  children,
  ...props
}: ProgressCircleProps) {
  const busyText = useText("In progress", ownBusyText);
  const { box, stroke, text } = sizes[size];
  const known = value !== null;
  const percent = known ? formatPercent(value, max, locale) : "";
  const part = known ? Math.min(1, Math.max(0, value / max)) : 0.25;
  const ring = { cx: 50, cy: 50, r: 50 - stroke / 2, fill: "none", strokeWidth: stroke, pathLength: 100 };
  return (
    <BaseProgress.Root
      render={<span />}
      value={value}
      max={max}
      aria-label={label}
      getAriaValueText={() => valueText || percent || busyText}
      className={cn("relative grid shrink-0 place-items-center", box, className)}
      {...props}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        className={cn(
          "absolute inset-0 size-full -rotate-90 rtl:-scale-x-100 rtl:rotate-90",
          !known && "animate-spin [animation-duration:1.6s] motion-reduce:animate-none",
        )}
      >
        <circle {...ring} className="stroke-divider" />
        {part > 0 && (
          <circle
            {...ring}
            strokeLinecap="round"
            strokeDasharray={`${part * 100} 100`}
            className="stroke-primary transition-[stroke-dasharray] duration-180 ease-out motion-reduce:transition-none"
          />
        )}
      </svg>
      {size !== "sm" && <span className={cn("relative text-center tabular-nums", text)}>{children ?? percent}</span>}
    </BaseProgress.Root>
  );
}
