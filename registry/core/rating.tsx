"use client";

import * as React from "react";
import { Star } from "@phosphor-icons/react";
import { useText } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

const sizes = { sm: "size-4", md: "size-6" };

function Stars({ value, max, size }: { value: number; max: number; size: keyof typeof sizes }) {
  return Array.from({ length: max }, (_, index) => (
    <span key={index} aria-hidden className={cn("relative block shrink-0", sizes[size])}>
      <Star className="absolute inset-0 size-full text-mark" />
      <span
        className="absolute inset-y-0 start-0 overflow-hidden text-link"
        style={{ width: `${Math.min(1, Math.max(0, value - index)) * 100}%` }}
      >
        <Star weight="fill" className={cn("max-w-none", sizes[size])} />
      </span>
    </span>
  ));
}

export type RatingProps = Omit<React.ComponentProps<"div">, "defaultValue" | "children"> & {
  /** 0 means no rating yet. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  /** Allows half stars. */
  halves?: boolean;
  /** A word for each whole star, from the lowest to the highest. */
  words?: string[];
  /** Says the value, with `{value}` and `{max}`. */
  valueLabel?: string;
  /** Shown while there is no value. */
  emptyLabel?: string;
  /** Adds the value to a form. */
  name?: string;
  disabled?: boolean;
};

/** Gives a rating. Point and press, use the arrow keys, or type a number. Name it with `aria-label` or `aria-labelledby`. */
export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  halves = false,
  words,
  valueLabel: ownValueLabel,
  emptyLabel: ownEmptyLabel,
  name,
  disabled = false,
  className,
  ...props
}: RatingProps) {
  const valueLabel = useText("{value} of {max}", ownValueLabel);
  const emptyLabel = useText("No rating yet", ownEmptyLabel);
  const [inner, setInner] = React.useState(defaultValue);
  const [pointed, setPointed] = React.useState<number | null>(null);
  const value = valueProp ?? inner;
  const shown = pointed ?? value;
  const step = halves ? 0.5 : 1;
  const word = words?.[Math.ceil(shown) - 1];
  const say = (count: number) => (count > 0 ? fill(valueLabel, { value: count, max }) : emptyLabel);
  const text = say(shown);

  const commit = (next: number) => {
    const allowed = Math.min(max, Math.max(0, next));
    if (disabled || allowed === value) return;
    setInner(allowed);
    onValueChange?.(allowed);
  };
  const valueAt = (event: React.PointerEvent<HTMLElement>) => {
    const { left, right, width } = event.currentTarget.getBoundingClientRect();
    const distance =
      getComputedStyle(event.currentTarget).direction === "rtl" ? right - event.clientX : event.clientX - left;
    return Math.min(max, Math.max(step, Math.ceil((distance / width) * (max / step)) * step));
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      Home: step,
      End: max,
      Backspace: 0,
      Delete: 0,
    };
    const next = moves[event.key] ?? (/^\d$/.test(event.key) ? Number(event.key) : undefined);
    if (next === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    commit(next);
  };

  return (
    <div className={cn("flex w-fit items-center gap-2.5", disabled && "opacity-45", className)}>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={[say(value), words?.[Math.ceil(value) - 1]].filter(Boolean).join(", ")}
        aria-disabled={disabled || undefined}
        className={cn(
          "focus-ring flex touch-pan-y rounded-sm py-1.5 [&>span]:mx-0.5",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => !disabled && setPointed(valueAt(event))}
        onPointerMove={(event) => !disabled && setPointed(valueAt(event))}
        onPointerUp={(event) => {
          commit(valueAt(event));
          if (event.pointerType !== "mouse") setPointed(null);
        }}
        onPointerLeave={() => setPointed(null)}
        onPointerCancel={() => setPointed(null)}
        {...props}
      >
        <Stars value={shown} max={max} size="md" />
      </div>
      <span aria-hidden className={cn("min-w-20 tabular-nums", shown === 0 && "text-muted-foreground")}>
        {word ?? text}
      </span>
      {name && <input type="hidden" name={name} value={value || ""} />}
    </div>
  );
}

export type RatingScoreProps = React.ComponentProps<"span"> & {
  value: number;
  max?: number;
  size?: keyof typeof sizes;
  /** Shows one star instead of all of them, for tight rows. */
  compact?: boolean;
  /** Says the average to screen readers, with `{value}` and `{max}`. */
  valueLabel?: string;
  locale?: string;
};

/** Shows an average. Text inside follows the stars, such as the number of reviews. */
export function RatingScore({
  value,
  max = 5,
  size = "sm",
  compact = false,
  valueLabel: ownValueLabel,
  locale = "en-US",
  className,
  children,
  ...props
}: RatingScoreProps) {
  const valueLabel = useText("{value} of {max} stars", ownValueLabel);
  const figure = value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <span className={cn("inline-flex items-center gap-2", size === "sm" && "text-sm", className)} {...props}>
      <span
        role="img"
        aria-label={fill(valueLabel, { value: figure, max })}
        className="inline-flex items-center gap-1.5"
      >
        {compact && <Stars value={1} max={1} size={size} />}
        <span aria-hidden className="font-semibold tabular-nums">
          {figure}
        </span>
        {!compact && (
          <span className="inline-flex gap-0.5">
            <Stars value={value} max={max} size={size} />
          </span>
        )}
      </span>
      {children && <span className="text-muted-foreground">{children}</span>}
    </span>
  );
}
