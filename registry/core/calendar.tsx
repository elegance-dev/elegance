"use client";

import * as React from "react";
import { CaretDown, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import {
  type DateRange,
  dayFromNumber,
  dayNumber,
  daysInMonth,
  formatDate,
  makeDay,
  useToday,
  weekStartOf,
} from "@/components/elegance/dates";
import { IconButton } from "@/components/elegance/icon-button";
import { Tooltip } from "@/components/elegance/tooltip";
import { useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

const words = {
  back: "Previous month",
  forward: "Next month",
  backYear: "Previous year",
  forwardYear: "Next year",
  backYears: "Earlier years",
  forwardYears: "Later years",
  pickMonth: "Choose a month",
  pickYear: "Choose a year",
  years: "{from} to {to}",
  today: "today",
  first: "first day",
  last: "last day",
  pickLast: "Choose the last day",
};

export type DayDetails = {
  /** Small text under the number, such as a price. */
  text?: string;
  /** Puts a dot under the number. Say what it stands for in `label`. */
  dot?: boolean;
  /** The whole meaning, such as "$96 a night". Read out after the date and shown as a tooltip. */
  label?: string;
};

export type CalendarOptions = {
  /** The first and last day that can be chosen. */
  min?: Date;
  max?: Date;
  /** Marks days that cannot be chosen. Return a text to say why. */
  unavailable?: (day: Date) => boolean | string;
  details?: (day: Date) => DayDetails | undefined;
  /** 0 is Sunday, 1 is Monday. Follows the locale by default. */
  weekStart?: number;
  today?: Date;
  locale?: string;
  /** The words on buttons and for screen readers. */
  labels?: Partial<typeof words>;
};

type CalendarValue = Date | Date[] | DateRange | null;

export type CalendarProps = CalendarOptions &
  Omit<React.ComponentProps<"div">, "defaultValue" | "children" | "ref"> & {
    /** Months side by side. The second one needs a width of 32rem and is left out below that. */
    months?: 1 | 2;
    /** The first month in view. */
    month?: Date;
    defaultMonth?: Date;
    onMonthChange?: (month: Date) => void;
  } & (
    | { mode?: "single"; value?: Date | null; defaultValue?: Date | null; onValueChange?: (value: Date) => void }
    | { mode: "multiple"; value?: Date[]; defaultValue?: Date[]; onValueChange?: (value: Date[]) => void }
    | {
        mode: "range";
        value?: DateRange | null;
        defaultValue?: DateRange | null;
        /** Runs after the first day too, with `to` still null. A range never covers an unavailable day. */
        onValueChange?: (value: DateRange) => void;
      }
  );

const datesOf = (value: CalendarValue) => {
  if (value === null) return [];
  if (value instanceof Date) return [value];
  if (Array.isArray(value)) return value;
  return value.to ? [value.from, value.to] : [value.from];
};

/** Months counted from year 0, for comparing and moving. */
const monthNumber = (date: Date) => date.getFullYear() * 12 + date.getMonth();
const monthFromNumber = (count: number) => makeDay(Math.floor(count / 12), ((count % 12) + 12) % 12, 1);

const chunk = <Item,>(list: Item[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, index) => list.slice(index * size, (index + 1) * size));

export function Calendar({
  mode = "single",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  months = 1,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  min,
  max,
  unavailable,
  details,
  weekStart: weekStartProp,
  today: todayProp,
  locale = "en-US",
  labels,
  className,
  ...props
}: CalendarProps) {
  const text = useTexts(words, labels);
  const weekStart = weekStartProp ?? weekStartOf(locale);
  const today = useToday(todayProp);
  const [root, focusCell] = useCellFocus();
  const [inner, setInner] = React.useState<CalendarValue>(defaultValue);
  const [innerMonth, setInnerMonth] = React.useState(defaultMonth);
  const [active, setActive] = React.useState<number>();
  const [preview, setPreview] = React.useState<number>();
  /** `at` is the month or year that has the focus while one is chosen. */
  const [view, setView] = React.useState<{ name: "days" | "months" | "years"; pane: number; at: number }>({
    name: "days",
    pane: 0,
    at: 0,
  });

  const [wide, setWide] = React.useState(true);
  React.useLayoutEffect(() => {
    const node = root.current;
    if (!node || months === 1) return;
    const measure = () => node.offsetWidth > 0 && setWide(node.offsetWidth >= 512);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [months, root]);
  const panes = wide ? months : 1;

  const value = valueProp === undefined ? inner : valueProp;
  const picked = datesOf(value).map(dayNumber);
  const isRange = mode === "range";
  const pending = isRange && picked.length === 1;

  const lowest = min ? dayNumber(min) : -Infinity;
  const highest = max ? dayNumber(max) : Infinity;
  const clamp = (day: number) => Math.min(Math.max(day, lowest), highest);
  const blocked = (day: number) => day < lowest || day > highest || (unavailable?.(dayFromNumber(day)) ?? false);
  const crosses = (from: number, to: number) => {
    for (let day = Math.min(from, to); day <= Math.max(from, to); day++) if (blocked(day)) return true;
    return false;
  };

  const lastMonth = max ? monthNumber(max) : Infinity;
  const start = picked[0] ?? (today && dayNumber(today));
  const known = monthProp ?? innerMonth ?? (start === undefined ? undefined : dayFromNumber(clamp(start)));
  // Nothing useful can be drawn before the clock is known. The space is kept.
  let shown = known ? monthNumber(known) : 24000;
  if (!monthProp && !innerMonth && shown + panes - 1 > lastMonth) shown = lastMonth - panes + 1;
  const isShown = (day: number) => {
    const at = monthNumber(dayFromNumber(day));
    return at >= shown && at < shown + panes;
  };

  const showMonth = (at: number) => {
    setInnerMonth(monthFromNumber(at));
    onMonthChange?.(monthFromNumber(at));
  };

  // A value that is set from outside brings its month into view.
  const key = picked.join();
  const [seen, setSeen] = React.useState(key);
  if (key !== seen) {
    setSeen(key);
    const fresh = picked.find((day) => !seen.split(",").includes(String(day)));
    if (fresh !== undefined && !isShown(fresh) && !monthProp)
      setInnerMonth(monthFromNumber(monthNumber(dayFromNumber(fresh)) - (fresh === picked[1] ? panes - 1 : 0)));
  }

  const firstDay = dayNumber(monthFromNumber(shown));
  const paneDays = Array.from(
    { length: dayNumber(monthFromNumber(shown + 1)) - firstDay },
    (_, index) => firstDay + index,
  );
  const tabStop =
    [active, ...picked, today && dayNumber(today)].find((day) => day !== undefined && isShown(day)) ??
    paneDays.find((day) => !blocked(day)) ??
    firstDay;

  const change = (next: CalendarValue) => {
    setInner(next);
    (onValueChange as ((value: CalendarValue) => void) | undefined)?.(next);
  };
  const pick = (day: number) => {
    if (blocked(day)) return;
    const date = dayFromNumber(day);
    setActive(day);
    setPreview(undefined);
    if (mode === "single") change(date);
    else if (mode === "multiple") {
      const others = picked.filter((entry) => entry !== day);
      const next = others.length < picked.length ? others : [...others, day].sort((a, b) => a - b);
      change(next.map(dayFromNumber));
    } else if (pending && !crosses(picked[0], day)) {
      change({ from: dayFromNumber(Math.min(picked[0], day)), to: dayFromNumber(Math.max(picked[0], day)) });
    } else change({ from: date, to: null });
  };

  const moveToDay = (day: number) => {
    const next = clamp(day);
    const at = monthNumber(dayFromNumber(next));
    if (at < shown) showMonth(at);
    else if (at >= shown + panes) showMonth(at - panes + 1);
    setActive(next);
    setPreview(next);
    focusCell(next);
  };
  const pageDays = (day: number, count: number, far: boolean) => {
    const date = dayFromNumber(day);
    const month = monthFromNumber(monthNumber(date) + count * (far ? 12 : 1));
    const length = daysInMonth(month.getFullYear(), month.getMonth());
    return dayNumber(makeDay(month.getFullYear(), month.getMonth(), Math.min(date.getDate(), length)));
  };

  const openView = (name: "months" | "years", pane: number, at: number) => {
    setView({ name, pane, at });
    focusCell(at);
  };
  const closeView = (day: number) => {
    setView({ name: "days", pane: 0, at: 0 });
    setActive(day);
    focusCell(day);
  };
  const pickMonth = (at: number) => {
    showMonth(at - view.pane);
    closeView(clamp(dayNumber(monthFromNumber(at))));
  };

  const end = picked[1] ?? (pending && preview !== undefined && !crosses(picked[0], preview) ? preview : undefined);
  const low = end === undefined ? picked[0] : Math.min(picked[0], end);
  const high = end === undefined ? picked[0] : Math.max(picked[0], end);

  const dayCell = (day: number): CalendarCell => {
    const date = dayFromNumber(day);
    const reason = blocked(day);
    const info = details?.(date);
    const hint = [typeof reason === "string" && reason, info?.label].filter(Boolean).join(", ");
    const chosen = picked.includes(day);
    const within = isRange && low !== undefined && day >= low && day <= high;
    return {
      at: day,
      text: formatDate(date, locale, { day: "numeric" }).replace(/[日일]$/, ""),
      name: [
        formatDate(date, locale, { dateStyle: "full" }),
        today && day === dayNumber(today) && text.today,
        isRange && chosen && (day === picked[0] ? text.first : text.last),
        !info?.label && info?.text,
        hint,
      ]
        .filter(Boolean)
        .join(", "),
      chosen,
      within,
      joinsBefore: isRange ? within && day > low : chosen && picked.includes(day - 1),
      joinsAfter: isRange ? within && day < high : chosen && picked.includes(day + 1),
      current: today !== undefined && day === dayNumber(today),
      disabled: reason !== false,
      hint: hint || undefined,
      note: info?.text,
      dot: info?.dot,
    };
  };

  const weekdays = Array.from({ length: 7 }, (_, index) => {
    // 3 January 2027 is a Sunday.
    const date = makeDay(2027, 0, 3 + ((weekStart + index) % 7));
    return {
      name: formatDate(date, locale, { weekday: "long" }),
      short: formatDate(date, locale, { weekday: "short" }),
      narrow: formatDate(date, locale, { weekday: "narrow" }),
    };
  });
  const heads = weekdays.map(({ name, short, narrow }) => ({
    name,
    text: weekdays.every((day) => day.short.length < 4) ? short : narrow,
  }));

  const monthName = (at: number) => formatDate(monthFromNumber(at), locale, { month: "long", year: "numeric" });
  const isDays = view.name === "days";
  const go = (count: number) => {
    if (isDays) {
      showMonth(shown + count);
      setActive(undefined);
    } else setView({ ...view, at: view.at + count * 12 });
  };
  const year = view.name === "years" ? view.at : Math.floor(view.at / 12);
  const firstYear = Math.floor(year / 12) * 12;
  const page = {
    days: { from: shown, to: shown + panes - 1, back: text.back, forward: text.forward },
    months: { from: year * 12, to: year * 12 + 11, back: text.backYear, forward: text.forwardYear },
    years: { from: firstYear * 12, to: firstYear * 12 + 143, back: text.backYears, forward: text.forwardYears },
  }[view.name];
  const firstMonth = min ? monthNumber(min) : 12;

  return (
    <div
      ref={root}
      className={cn(
        "relative",
        months === 2 ? "@container w-full max-w-156" : "w-70 max-w-full",
        !known && "invisible",
        className,
      )}
      onKeyDownCapture={(event) => {
        if (event.key !== "Escape" || isDays) return;
        event.stopPropagation();
        closeView(tabStop);
      }}
      {...props}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between *:pointer-events-auto">
        <IconButton
          label={page.back}
          size="sm"
          className="size-9"
          disabled={page.from <= firstMonth}
          focusableWhenDisabled
          onClick={() => go(-1)}
        >
          <CaretLeft weight="bold" className="size-4 rtl:rotate-180" />
        </IconButton>
        <IconButton
          label={page.forward}
          size="sm"
          className="size-9"
          disabled={page.to >= lastMonth}
          focusableWhenDisabled
          onClick={() => go(1)}
        >
          <CaretRight weight="bold" className="size-4 rtl:rotate-180" />
        </IconButton>
      </div>
      <p role="status" className="sr-only">
        {pending
          ? text.pickLast
          : isDays && Array.from({ length: panes }, (_, pane) => monthName(shown + pane)).join(", ")}
      </p>

      {isDays ? (
        <div className="flex gap-6" onPointerLeave={() => setPreview(undefined)}>
          {Array.from({ length: panes }, (_, pane) => {
            const at = shown + pane;
            const first = monthFromNumber(at);
            const lead = (first.getDay() - weekStart + 7) % 7;
            const count = daysInMonth(first.getFullYear(), first.getMonth());
            const cells = [
              ...Array<null>(lead).fill(null),
              ...Array.from({ length: count }, (_, index) => dayCell(dayNumber(first) + index)),
            ];
            return (
              <div key={pane} className={cn("min-w-0 flex-1", pane > 0 && "hidden @lg:block")}>
                <CalendarTitle label={text.pickMonth} onClick={() => openView("months", pane, at)}>
                  {monthName(at)}
                </CalendarTitle>
                <CalendarCells
                  label={monthName(at)}
                  heads={heads}
                  columns={7}
                  lines={6}
                  rows={chunk(cells, 7)}
                  active={tabStop}
                  several={mode !== "single"}
                  tall={Boolean(details) && cells.some((cell) => cell?.note)}
                  onMove={moveToDay}
                  onPage={pageDays}
                  onPick={pick}
                  onPreview={setPreview}
                />
              </div>
            );
          })}
        </div>
      ) : view.name === "months" ? (
        <>
          <CalendarTitle label={text.pickYear} onClick={() => openView("years", view.pane, year)}>
            {formatDate(makeDay(year, 0, 1), locale, { year: "numeric" })}
          </CalendarTitle>
          <CalendarCells
            className="mt-1.5"
            label={text.pickMonth}
            columns={3}
            roomy
            rows={chunk(
              Array.from({ length: 12 }, (_, index) => {
                const at = year * 12 + index;
                return {
                  at,
                  text: formatDate(monthFromNumber(at), locale, { month: "short" }),
                  name: monthName(at),
                  chosen: at === shown + view.pane,
                  current: today !== undefined && at === monthNumber(today),
                  disabled: at < firstMonth || at > lastMonth,
                };
              }),
              3,
            )}
            active={view.at}
            onMove={(at) => openView("months", view.pane, Math.min(Math.max(at, firstMonth), lastMonth))}
            onPage={(at, count, far) => at + count * (far ? 120 : 12)}
            onPick={pickMonth}
          />
        </>
      ) : (
        <>
          <p className="grid h-9 place-items-center font-semibold tabular-nums">
            {text.years
              .replace("{from}", formatDate(makeDay(Math.max(firstYear, 1), 0, 1), locale, { year: "numeric" }))
              .replace("{to}", formatDate(makeDay(firstYear + 11, 0, 1), locale, { year: "numeric" }))}
          </p>
          <CalendarCells
            className="mt-1.5"
            label={text.pickYear}
            columns={3}
            roomy
            rows={chunk(
              Array.from({ length: 12 }, (_, index) => {
                const at = firstYear + index;
                const name = formatDate(makeDay(Math.max(at, 1), 0, 1), locale, { year: "numeric" });
                return {
                  at,
                  text: name,
                  name,
                  chosen: at === Math.floor((shown + view.pane) / 12),
                  current: today?.getFullYear() === at,
                  disabled: at < 1 || at * 12 + 11 < firstMonth || at * 12 > lastMonth,
                };
              }),
              3,
            )}
            active={view.at}
            onMove={(at) =>
              openView(
                "years",
                view.pane,
                Math.min(Math.max(at, Math.floor(firstMonth / 12)), Math.floor(lastMonth / 12)),
              )
            }
            onPage={(at, count, far) => at + count * (far ? 120 : 12)}
            onPick={(at) => openView("months", view.pane, at * 12 + ((shown + view.pane) % 12))}
          />
        </>
      )}
    </div>
  );
}

/** The name above a grid, which leads to the next larger one. */
export function CalendarTitle({ label, children, ...props }: { label: string; onClick: () => void; children: string }) {
  return (
    <div className="flex h-9 justify-center">
      <Button
        variant="ghost"
        size="sm"
        aria-label={`${children}, ${label}`}
        className="h-9 gap-1.5 text-[0.9375rem] tabular-nums"
        {...props}
      >
        {children}
        <CaretDown weight="bold" className="size-3 text-muted-foreground" />
      </Button>
    </div>
  );
}

export type CalendarCell = {
  /** Its place in the order of all days, months or years. */
  at: number;
  text: string;
  /** The full name for screen readers. */
  name: string;
  chosen?: boolean;
  /** Part of a chosen range. */
  within?: boolean;
  /** The chosen part goes on in the cell before or after. */
  joinsBefore?: boolean;
  joinsAfter?: boolean;
  /** Holds today. */
  current?: boolean;
  disabled?: boolean;
  /** Shown on hover and focus. */
  hint?: string;
  note?: string;
  dot?: boolean;
};

export type CalendarCellsProps = {
  /** Names the grid for screen readers. */
  label: string;
  heads?: { text: string; name: string }[];
  columns: number;
  rows: (CalendarCell | null)[][];
  /** The number of lines that always take up space. */
  lines?: number;
  /** The one cell that can be reached with Tab. */
  active: number;
  several?: boolean;
  tall?: boolean;
  roomy?: boolean;
  onMove: (at: number) => void;
  /** Where Page Up and Page Down lead. `far` is with Shift. */
  onPage: (at: number, count: number, far: boolean) => number;
  onPick: (at: number) => void;
  onPreview?: (at: number) => void;
  className?: string;
};

/** Days, months or years in rows, with arrow keys. */
export function CalendarCells({
  label,
  heads,
  columns,
  rows,
  lines = rows.length,
  active,
  several = false,
  tall = false,
  roomy = false,
  onMove,
  onPage,
  onPick,
  onPreview,
  className,
}: CalendarCellsProps) {
  // Four rows of months take as much space as the days they replace.
  const height = roomy ? "h-15.5" : tall ? "h-12" : "h-9";
  const line = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const at = Number((event.target as HTMLElement).dataset.at ?? active);
    const column = Math.max(0, ...rows.map((row) => row.findIndex((cell) => cell?.at === at)));
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const steps: Record<string, number> = {
      ArrowLeft: -forward,
      ArrowRight: forward,
      ArrowUp: -columns,
      ArrowDown: columns,
      Home: -column,
      End: columns - 1 - column,
    };
    const pages = event.key === "PageUp" ? -1 : event.key === "PageDown" ? 1 : 0;
    if (!pages && !(event.key in steps)) return;
    event.preventDefault();
    onMove(pages ? onPage(at, pages, event.shiftKey) : at + steps[event.key]);
  };

  return (
    <div
      role="grid"
      aria-label={label}
      aria-multiselectable={several || undefined}
      onKeyDown={onKeyDown}
      className={cn("grid gap-y-0.5", className)}
    >
      {heads && (
        <div role="row" className="grid h-8 items-center" style={line}>
          {heads.map((head) => (
            <span
              key={head.name}
              role="columnheader"
              aria-label={head.name}
              className="text-center text-[0.8125rem] text-muted-foreground"
            >
              {head.text}
            </span>
          ))}
        </div>
      )}
      {rows.map((row, index) => (
        <div key={index} role="row" className="grid" style={line}>
          {row.map((cell, column) => {
            if (!cell) return <span key={column} role="gridcell" className={height} />;
            const joinsBefore = cell.joinsBefore && column > 0 && row[column - 1];
            const joinsAfter = cell.joinsAfter && column < columns - 1 && row[column + 1];
            const button = (
              <button
                type="button"
                role="gridcell"
                data-at={cell.at}
                tabIndex={cell.at === active ? 0 : -1}
                aria-selected={Boolean(cell.chosen || cell.within)}
                aria-disabled={cell.disabled || undefined}
                aria-current={cell.current ? "date" : undefined}
                onClick={() => !cell.disabled && onPick(cell.at)}
                onPointerEnter={() => onPreview?.(cell.at)}
                className={cn(
                  "relative flex min-w-0 cursor-pointer flex-col items-center justify-center border border-transparent tabular-nums select-none",
                  "focus-visible:z-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  height,
                  !joinsBefore && "rounded-s-md",
                  !joinsAfter && "rounded-e-md",
                  cell.current && !cell.chosen && "border-input",
                  cell.chosen
                    ? "bg-primary font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground active:bg-primary-press"
                    : cell.within
                      ? "bg-[color-mix(in_oklab,var(--primary)_12%,transparent)] hover:bg-[color-mix(in_oklab,var(--primary)_20%,transparent)]"
                      : cell.disabled
                        ? "cursor-not-allowed text-muted-foreground opacity-55"
                        : "hover:bg-accent active:bg-accent-press",
                  cell.disabled && cell.hint && "line-through",
                )}
              >
                <span aria-hidden className="max-w-full truncate">
                  {cell.text}
                </span>
                {cell.note && (
                  <span
                    aria-hidden
                    className={cn("max-w-full truncate text-xs font-normal", !cell.chosen && "text-muted-foreground")}
                  >
                    {cell.note}
                  </span>
                )}
                <span className="sr-only">{cell.name}</span>
                {cell.dot && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-current" />}
              </button>
            );
            return cell.hint ? (
              <Tooltip key={cell.at} content={cell.hint}>
                {button}
              </Tooltip>
            ) : (
              <React.Fragment key={cell.at}>{button}</React.Fragment>
            );
          })}
        </div>
      ))}
      {Array.from({ length: lines - rows.length }, (_, index) => (
        <div key={index} aria-hidden className={height} />
      ))}
    </div>
  );
}

/** A ref for the frame around the cells, and a function that focuses a cell once it has been drawn. */
export function useCellFocus() {
  const root = React.useRef<HTMLDivElement>(null);
  const wanted = React.useRef<number>(undefined);
  React.useEffect(() => {
    if (wanted.current === undefined) return;
    root.current?.querySelector<HTMLElement>(`[data-at="${wanted.current}"]`)?.focus();
    wanted.current = undefined;
  });
  return [root, (at: number) => void (wanted.current = at)] as const;
}
