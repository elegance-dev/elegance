"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type ChartSeries = {
  /** Property of each data row that holds the value. */
  key: string;
  label: string;
  /** Any CSS color. Colors follow the order of the series when this is left out. */
  color?: string;
};

export type ChartRow = Record<string, string | number | null>;

export const chartColor = (index: number, color?: string) => color ?? `var(--chart-${(index % 7) + 1})`;

/** The words and the number format of every chart. `Translation` translates the words. Set the locale here. */
export const chartWords = {
  locale: "en-US",
  chart: "chart",
  cursorHelp: "{label}. Use the arrow keys to read values.",
  noData: "No data",
  empty: "Nothing to show yet",
  loading: "Loading",
  share: "Share",
  total: "Total",
  other: "Other",
  group: "Group",
  none: "None",
  change: "Change",
  amount: "Amount",
  average: "Average",
  median: "Median",
  lowest: "Lowest",
  highest: "Highest",
  first: "First",
  latest: "Latest",
  values: "Values",
  all: "All",
  actual: "Actual",
  target: "Target",
  expected: "Expected",
  reached: "Reached",
  band: "Band",
  event: "Event",
  state: "Status",
  from: "From",
  to: "To",
  rank: "Rank",
  open: "Opening",
  high: "High",
  low: "Low",
  close: "Closing",
  openToClose: "Open to close",
  volume: "Volume",
  sumSoFar: "Running total",
  addedUp: "Cumulative",
  ofFirstStep: "Of the first step",
  againstStepBefore: "Compared with the previous step",
  ofEverything: "Of total",
  withinLimits: "Within the limits",
  note: "Note",
  yes: "Yes",
  lowerQuarter: "25th percentile",
  upperQuarter: "75th percentile",
  middleHalf: "Middle 50%",
  now: "Now",
  whenPaused: "When paused",
  noReading: "No reading",
  waiting: "Waiting for the first reading",
  pause: "Pause",
  resume: "Continue",
  paused: "paused",
  pausedWith: "paused with {count} new",
  rangeStart: "Start of the range",
  rangeEnd: "End of the range",
  above: "Above the upper limit",
  below: "Below the lower limit",
  of: "Of {name}",
  range: "{from} to {to}",
  under: "{percent}% under",
  secondsAgo: "{count} s ago",
  outOf: "{value} of {max}",
  orMore: "{amount} or more",
  ofTarget: "of {target}",
  daysAboveZero: "Days above zero",
  loadingOf: "Loading {name}",
  showFirst: "Show the first {count}",
  showAll: "Show all {count}",
  days: "{count} d",
  hours: "{count} h",
  minutes: "{count} min",
};

export const formatNumber = (value: number) => value.toLocaleString(chartWords.locale, { maximumFractionDigits: 1 });

/** Maps a value from a domain to a range. */
export const scale =
  ([low, high]: [number, number], [start, end]: [number, number]) =>
  (value: number) =>
    high === low ? (start + end) / 2 : start + ((value - low) / (high - low)) * (end - start);

/** Round numbers that cover the values, for axis lines and labels. */
export function niceTicks(low: number, high: number, count = 4): number[] {
  if (low === high) return [low, high + 1];
  const rough = (high - low) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((unit) => unit * power).find((size) => size >= rough) ?? rough;
  const first = Math.floor(low / step) * step;
  const last = Math.ceil(high / step) * step;
  return Array.from({ length: Math.round((last - first) / step) + 1 }, (_, index) =>
    Number((first + index * step).toFixed(10)),
  );
}

/** Positions of equal bands with a gap, for bars and columns. */
export function bands(count: number, [start, end]: [number, number], gap = 0.3) {
  const step = (end - start) / Math.max(1, count);
  const width = step * (1 - gap);
  return { step, width, at: (index: number) => start + index * step + (step - width) / 2 };
}

export type ChartSize = { width: number; height: number };

export type ChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  /** Says what the chart shows. Read out by screen readers. */
  label: string;
  height?: number;
  legend?: { label: string; color: string; dashed?: boolean }[];
  /** The same data as rows, for people who cannot see the drawing. */
  table: { head: string[]; rows: (string | number)[][] };
  children: (size: ChartSize) => React.ReactNode;
};

/** Screen readers announce changes reliably only in an element that was on the page before them. */
const SpokenContext = React.createContext<React.RefObject<HTMLDivElement | null> | null>(null);

/** Measures its own width so that lines and text keep their size on every screen. */
export function Chart({ label, height = 240, legend, table, className, children, ...props }: ChartProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const spoken = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);

  React.useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    setWidth(node.clientWidth);
    const observer = new ResizeObserver(() => flushSync(() => setWidth(node.clientWidth)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={cn("w-full min-w-0", className)} {...props}>
      {legend && legend.length > 1 && <ChartLegend items={legend} className="mb-3" />}
      {/* Positions and text anchors count from the left in every writing direction. */}
      <div ref={box} dir="ltr" className="relative" style={{ height }}>
        <SpokenContext value={spoken}>{width > 0 && children({ width, height })}</SpokenContext>
      </div>
      <div ref={spoken} role="status" className="sr-only" />
      {/* A table never gets narrower than its cells, so the element around it is the one that is hidden. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {table.head.map((cell, index) =>
                cell ? (
                  <th key={index} scope="col">
                    {cell}
                  </th>
                ) : (
                  <td key={index} />
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) =>
                  column === 0 ? (
                    <th key={column} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={column}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export function ChartLegend({
  items,
  className,
}: {
  items: { label: string; color: string; dashed?: boolean }[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-1 text-sm", className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <ChartKey color={item.color} dashed={item.dashed} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export function ChartKey({ color, dashed = false }: { color: string; dashed?: boolean }) {
  return dashed ? (
    <span aria-hidden className="w-3 border-t-2 border-dashed" style={{ borderColor: color }} />
  ) : (
    <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: color }} />
  );
}

/** Horizontal lines with their values. The line at zero is the baseline, or the lowest one when there is no zero. */
export function ChartYAxis({
  ticks,
  y,
  left,
  right,
  format = formatNumber,
}: {
  ticks: number[];
  y: (value: number) => number;
  left: number;
  right: number;
  format?: (value: number) => string;
}) {
  const base = ticks.includes(0) ? 0 : ticks[0];
  return (
    <g aria-hidden>
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={left}
            x2={right}
            y1={y(tick)}
            y2={y(tick)}
            shapeRendering="crispEdges"
            className={tick === base ? "stroke-input" : "stroke-divider"}
          />
          <text
            x={left - 10}
            y={y(tick)}
            dy="0.32em"
            textAnchor="end"
            className="fill-muted-foreground text-xs tabular-nums"
          >
            {format(tick)}
          </text>
        </g>
      ))}
    </g>
  );
}

/** Labels under the plot. Labels that would touch are left out. */
export function ChartXAxis({
  labels,
  x,
  y,
  width,
}: {
  labels: string[];
  x: (index: number) => number;
  y: number;
  /** Width of the plot, used to work out how many labels fit. */
  width: number;
}) {
  const longest = Math.max(...labels.map((label) => label.length), 1) * 6.4 + 14;
  const every = Math.max(1, Math.ceil((labels.length * longest) / Math.max(1, width)));
  return (
    <g aria-hidden>
      {labels.map((label, index) => {
        if (index % every !== 0) return null;
        // The plot ends 8px before the edge of the chart. The last label may use that space.
        const last = index > 0 && x(index) > x(0) + width - 16;
        return (
          <text
            key={index}
            x={x(index) + (last ? 8 : 0)}
            y={y}
            textAnchor={last ? "end" : "middle"}
            className="fill-muted-foreground text-xs"
          >
            {label}
          </text>
        );
      })}
    </g>
  );
}

/** Space the vertical axis needs for its labels. */
export const axisWidth = (ticks: number[], format: (value: number) => string = formatNumber) =>
  Math.max(...ticks.map((tick) => format(tick).length)) * 7 + 12;

/** Tracks the row under the pointer, and moves it with the arrow keys. Spread `cursorProps` on the plot. */
export function useChartCursor(count: number, indexAt: (x: number, y: number) => number | null, label: string) {
  const words = useTexts(chartWords);
  const [active, setActive] = React.useState<number | null>(null);
  const locate = (event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setActive(indexAt(event.clientX - box.left, event.clientY - box.top));
  };
  const cursorProps = {
    "data-plot": "",
    tabIndex: 0,
    role: "group",
    "aria-roledescription": words.chart,
    "aria-label": fill(words.cursorHelp, { label }),
    onPointerMove: locate,
    onPointerDown: locate,
    // Lifting a finger also counts as leaving. The value then stays until the next tap elsewhere.
    onPointerLeave: (event: React.PointerEvent) => event.pointerType !== "touch" && setActive(null),
    onBlur: () => setActive(null),
    onKeyDown: (event: React.KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (event.key === "Escape") setActive(null);
      else if (event.key === "Home") setActive(0);
      else if (event.key === "End") setActive(count - 1);
      else if (step)
        setActive((now) => (now === null ? (step > 0 ? 0 : count - 1) : Math.min(count - 1, Math.max(0, now + step))));
      else return;
      event.preventDefault();
    },
  } as const;
  return { active, setActive, cursorProps };
}

/** Place inside the plot. It stays on the page and is announced to screen readers. */
export function ChartTooltip({
  x,
  y,
  width,
  title,
  rows,
}: {
  x: number;
  y: number;
  /** Width of the chart. */
  width: number;
  title?: React.ReactNode;
  rows: { label?: React.ReactNode; value: React.ReactNode; color?: string }[];
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const spoken = React.use(SpokenContext);
  const flip = x > width / 2;

  React.useEffect(() => {
    const region = spoken?.current;
    const text = box.current?.innerText.replace(/\s*\n\s*/g, ", ") ?? "";
    if (region && region.textContent !== text) region.textContent = text;
  });
  React.useEffect(() => {
    const region = spoken?.current;
    return () => {
      if (region) region.textContent = "";
    };
  }, [spoken]);

  // On narrow screens a wide tooltip would reach past the edge of the page.
  React.useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    node.style.marginLeft = "0px";
    const { left, right } = node.getBoundingClientRect();
    node.style.marginLeft = `${Math.max(8 - left, Math.min(0, document.documentElement.clientWidth - 8 - right))}px`;
  });

  return (
    <div
      ref={box}
      role={spoken ? undefined : "status"}
      aria-hidden={spoken ? true : undefined}
      className="pointer-events-none absolute z-10 w-max max-w-60 rounded-lg border border-open bg-popover px-2.5 py-1.5 text-[0.8125rem] text-popover-foreground shadow-panel"
      style={{ left: x, top: y, transform: `translate(${flip ? "calc(-100% - 12px)" : "12px"}, -50%)` }}
    >
      {title && <p className="text-muted-foreground">{title}</p>}
      {rows.map((row, index) => (
        <p key={index} className="flex items-center gap-2">
          {row.color && <ChartKey color={row.color} />}
          {row.label && <span>{row.label}</span>}
          <span className="ms-auto ps-3 font-semibold tabular-nums">{row.value}</span>
        </p>
      ))}
    </div>
  );
}
