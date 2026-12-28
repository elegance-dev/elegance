"use client";

import * as React from "react";
import { dayNumberIn, formatDate, useNow } from "@/components/elegance/dates";
import { Tooltip } from "@/components/elegance/tooltip";
import { cn } from "@/lib/utils";

/** How long ago or ahead `date` is. Days follow the calendar, so late last night is "yesterday". */
export function formatRelative(
  date: Date,
  now: Date,
  locale = "en-US",
  style: Intl.RelativeTimeFormatStyle = "long",
  timeZone?: string,
) {
  const words = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style });
  const minutes = (date.getTime() - now.getTime()) / 60_000;
  const days = dayNumberIn(date, timeZone) - dayNumberIn(now, timeZone);
  if (Math.abs(minutes) < 1) return words.format(0, "second");
  if (Math.abs(minutes) < 60) return words.format(Math.trunc(minutes), "minute");
  if (Math.abs(minutes) < 12 * 60 || days === 0) return words.format(Math.trunc(minutes / 60), "hour");
  if (Math.abs(days) < 7) return words.format(days, "day");
  if (Math.abs(days) < 30) return words.format(Math.trunc(days / 7), "week");
  if (Math.abs(days) < 365)
    return words.format(Math.sign(days) * Math.max(1, Math.floor(Math.abs(days) / 30.4)), "month");
  return words.format(Math.trunc(days / 365), "year");
}

export type RelativeTimeProps = Omit<React.ComponentProps<"time">, "dateTime" | "children"> & {
  date: Date;
  /** Holds the text still, for a fixed moment. Without it the text follows the clock. */
  now?: Date;
  /** Writes the date itself once it is further away than this many days. */
  maxDays?: number;
  /** `short` writes "2 hr. ago", `narrow` writes "2h ago". */
  format?: Intl.RelativeTimeFormatStyle;
  /** Such as "America/Chicago". Without it the reader's own. */
  timeZone?: string;
  locale?: string;
};

const exact: Intl.DateTimeFormatOptions = {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
};

/** Shows the exact time on hover. The server writes the date, in its own time zone, until the page is ready. */
export function RelativeTime({
  date,
  now: nowProp,
  maxDays = Infinity,
  format = "long",
  timeZone,
  locale = "en-US",
  className,
  ...props
}: RelativeTimeProps) {
  const now = useNow(nowProp);
  const near = now && Math.abs(dayNumberIn(date, timeZone) - dayNumberIn(now, timeZone)) <= maxDays;
  const sameYear = now?.getFullYear() === date.getFullYear();
  const write = (options: Intl.DateTimeFormatOptions) => formatDate(date, locale, { ...options, timeZone });
  return (
    <Tooltip content={write({ ...exact, timeZoneName: timeZone ? "short" : undefined })}>
      <time dateTime={date.toISOString()} suppressHydrationWarning className={cn("tabular-nums", className)} {...props}>
        {near
          ? formatRelative(date, now, locale, format, timeZone)
          : write(sameYear ? { month: "short", day: "numeric" } : { dateStyle: "medium" })}
      </time>
    </Tooltip>
  );
}
