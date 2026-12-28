import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-primary text-primary-foreground",
  destructive: "bg-destructive-fill text-destructive-foreground",
  success: "bg-success text-card",
  warning: "bg-warning text-card",
  neutral: "bg-muted-foreground text-card",
};

export type CountBadgeProps = React.ComponentProps<"span"> & {
  /** Nothing is shown for 0. Leave it out to show a dot. */
  count?: number;
  max?: number;
  /** What the mark means, such as "3 unread messages". Announced when it changes. */
  label: string;
  tone?: keyof typeof tones;
  /** Moves the mark inward, onto the icon of a button without an outline. */
  inset?: boolean;
  locale?: string;
};

/** Puts a number or a dot on the corner of its child. The ring takes the color of `--surface`, a card by default. */
export function CountBadge({
  count,
  max = 99,
  label,
  tone = "primary",
  inset = false,
  locale = "en-US",
  className,
  children,
  ...props
}: CountBadgeProps) {
  const dot = count === undefined;
  const hidden = !dot && count <= 0;
  const write = (value: number) => new Intl.NumberFormat(locale).format(value);
  return (
    <span className={cn("relative inline-flex w-fit", className)} {...props}>
      {children}
      {!hidden && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute z-1 grid place-items-center border-2 border-(--surface,var(--card)) leading-none tabular-nums",
            dot
              ? "-end-1 -top-1 size-3.5 rounded-full"
              : "-top-2 left-[calc(100%-0.75rem)] h-5.5 min-w-5.5 rounded-[7px] px-1 text-xs font-semibold rtl:right-[calc(100%-0.75rem)] rtl:left-auto",
            inset &&
              (dot ? "end-1.75 top-1.75 size-3" : "top-0 left-[calc(50%+0.0625rem)] rtl:right-[calc(50%+0.0625rem)]"),
            tones[tone],
          )}
        >
          {!dot && (count > max ? `${write(max)}+` : write(count))}
        </span>
      )}
      <span role="status" className="sr-only">
        {hidden ? "" : label}
      </span>
    </span>
  );
}
