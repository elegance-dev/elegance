"use client";

import * as React from "react";
import {
  type bands,
  chartColor,
  ChartKey,
  type ChartRow,
  type ChartSeries,
  chartWords,
  formatNumber,
  niceTicks,
  useChartCursor,
} from "@/components/elegance/chart";
import { useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

/** For the element that draws a chart and takes the `cursorProps`. */
export const plotClass = "focus-ring absolute inset-0 touch-pan-y rounded-sm";

/* Text */

let ruler: CanvasRenderingContext2D | null | undefined;

/**
 * Width of a label in the font of the page, and a guess on a server. Digits count as zeros, because figures of equal
 * width need more room.
 */
export function textWidth(text: string, size = 12) {
  if (typeof document !== "undefined") ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return text.length * size * 0.56;
  ruler.font = `500 ${size}px ${getComputedStyle(document.body).fontFamily}`;
  return ruler.measureText(text.replace(/\d/g, "0")).width;
}

export const widestText = (texts: string[], size = 12) => Math.max(0, ...texts.map((text) => textWidth(text, size)));

/** Cuts a label to a width. Show the full text in the tooltip. */
export function shorten(text: string, width: number, size = 12) {
  if (textWidth(text, size) <= width) return text;
  let end = text.length - 1;
  while (end > 1 && textWidth(`${text.slice(0, end).trimEnd()}…`, size) > width) end -= 1;
  return `${text.slice(0, end).trimEnd()}…`;
}

/** For the round values of a scale: 250,000 becomes 250K, and 0.25 is not rounded. */
export const shortNumber = (value: number) =>
  value.toLocaleString(
    chartWords.locale,
    Math.abs(value) < 100_000 ? { maximumFractionDigits: 6 } : { notation: "compact", maximumFractionDigits: 2 },
  );

/** Whole percent, but a small part is never written as 0% and an incomplete one never as 100%. */
export function formatShare(share: number) {
  if (share > 0 && share < 0.01) return "<1%";
  if (share > 0.99 && share < 1) return ">99%";
  return share.toLocaleString(chartWords.locale, { style: "percent", maximumFractionDigits: 0 });
}

/* Values */

export function readValue(row: ChartRow, key: string) {
  const value = row[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Round steps for a scale that always includes zero. Whole numbers never get steps such as 2.5. */
export function zeroTicks(values: number[], count = 4) {
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const whole = values.every(Number.isInteger);
  for (let steps = Math.max(1, count); steps > 1; steps--) {
    const ticks = niceTicks(low, high, steps).map((tick) => tick + 0);
    if (!whole || ticks.every(Number.isInteger)) return ticks;
  }
  return niceTicks(low, high, 1).map((tick) => tick + 0);
}

/** Gives every series its color before the hidden ones are left out. From the eighth on, they are added up as `other`. */
export function paintSeries<Series extends ChartSeries>(
  data: ChartRow[],
  series: Series[],
  hidden: string[] = [],
  other: string,
) {
  const painted = series.map((entry, index) => ({ ...entry, color: chartColor(index, entry.color) }));
  const shown = painted.slice(0, 7).filter((entry) => !hidden.includes(entry.key));
  const rest = painted.slice(7).filter((entry) => !hidden.includes(entry.key));
  if (rest.length === 0) return { data, series: shown };
  const key = "other-series";
  return {
    data: data.map((row): ChartRow => ({
      ...row,
      [key]: rest.reduce((sum, entry) => sum + (readValue(row, entry.key) ?? 0), 0),
    })),
    series: [...shown, { ...rest[0], key, label: other, color: "var(--mark)" }],
  };
}

/* Scales and bands */

/** Lines at round values with their labels. The line at zero is the baseline. */
export function ValueAxis({
  ticks,
  at,
  from,
  to,
  format,
  lying = false,
}: {
  ticks: number[];
  at: (value: number) => number;
  /** Where the lines start and end, across the scale. */
  from: number;
  to: number;
  /** Leave it out to draw the baseline only. */
  format?: (value: number) => string;
  /** The values run from left to right. */
  lying?: boolean;
}) {
  const base = ticks.includes(0) ? 0 : ticks[0];
  return (
    <g aria-hidden>
      {ticks.map((tick) => {
        if (!format && tick !== base) return null;
        const place = at(tick);
        return (
          <g key={tick}>
            <line
              {...(lying ? { x1: place, x2: place, y1: from, y2: to } : { x1: from, x2: to, y1: place, y2: place })}
              shapeRendering="crispEdges"
              className={tick === base ? "stroke-input" : "stroke-divider"}
            />
            {format && (
              <text
                {...(lying
                  ? { x: place, y: to + 18, textAnchor: "middle" }
                  : { x: from - 10, y: place, dy: "0.32em", textAnchor: "end" })}
                className="fill-muted-foreground text-xs tabular-nums"
              >
                {format(tick)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Splits a label at the last space that leaves room for the first line. */
export function twoLines(label: string, room: number) {
  if (textWidth(label) <= room) return [label];
  const words = label.split(" ");
  let count = words.length - 1;
  while (count > 1 && textWidth(words.slice(0, count).join(" ")) > room) count -= 1;
  return count < 1 ? [label] : [words.slice(0, count).join(" "), words.slice(count).join(" ")];
}

/** Fits labels into bands of a given width: whole, on two lines, shortened, or every second or third one. */
export function bandLabels(labels: string[], step: number, mostLines = 2) {
  const room = step - 8;
  const widest = widestText(labels);
  if (widest <= room) return { lines: labels.map((label) => [label]), deep: false };
  if (labels.length <= 8 && mostLines > 1) {
    const split = labels.map((label) => twoLines(label, room));
    if (step >= 40 || split.every((lines) => widestText(lines) <= room))
      return {
        lines: split.map((lines) => lines.map((line) => shorten(line, room))),
        deep: split.some((lines) => lines.length > 1),
      };
  }
  if (step >= 48) return { lines: labels.map((label) => [shorten(label, room)]), deep: false };
  const every = Math.ceil((widest + 12) / step);
  return { lines: labels.map((label, index) => (index % every === 0 ? [label] : [])), deep: false };
}

/** Labels under bands. The ones at the ends stay inside `left` and `right`. */
export function BandAxis({
  lines,
  at,
  y,
  left,
  right,
}: {
  lines: string[][];
  /** Middle of a band. */
  at: (index: number) => number;
  y: number;
  left: number;
  right: number;
}) {
  return (
    <g aria-hidden>
      {lines.map((parts, index) => {
        if (parts.length === 0) return null;
        const half = widestText(parts) / 2;
        const x = Math.max(left + half, Math.min(right - half, at(index)));
        return (
          <text key={index} y={y} textAnchor="middle" className="fill-muted-foreground text-xs">
            {parts.map((part, line) => (
              <tspan key={line} x={x} dy={line * 15}>
                {part}
              </tspan>
            ))}
          </text>
        );
      })}
    </g>
  );
}

/** Marks the band that is being read. Draw it first. */
export function BandHighlight({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return <rect x={x} y={y} width={Math.max(0, width)} height={Math.max(0, height)} rx={4} className="fill-accent" />;
}

/** Marks the row that is being read. It reaches past the chart, so that names at the edge have room. Draw it first. */
export function RowHighlight({ y, width, height }: { y: number; width: number; height: number }) {
  return <BandHighlight x={-8} y={y} width={width + 16} height={height} />;
}

/* Marks */

/** A bar from `base` to `end` that is round at the end only. `start` is its edge across the scale. */
export function barPath({
  base,
  end,
  start,
  size,
  lying = false,
  corner = 4,
}: {
  base: number;
  end: number;
  start: number;
  size: number;
  lying?: boolean;
  corner?: number;
}) {
  const radius = Math.min(corner, size / 2, Math.abs(end - base));
  const inner = end - Math.sign(end - base) * radius;
  const point = (across: number, along: number) =>
    lying ? `${along.toFixed(2)} ${across.toFixed(2)}` : `${across.toFixed(2)} ${along.toFixed(2)}`;
  const far = start + size;
  return `M${point(start, base)}L${point(start, inner)}Q${point(start, end)} ${point(start + radius, end)}L${point(far - radius, end)}Q${point(far, end)} ${point(far, inner)}L${point(far, base)}Z`;
}

export type ChartPoint = [number, number];

/** Parts of a line between missing values. */
function runs(points: (ChartPoint | null)[]) {
  const parts: ChartPoint[][] = [[]];
  for (const point of points) {
    if (point) parts[parts.length - 1].push(point);
    else parts.push([]);
  }
  return parts.filter((part) => part.length > 0);
}

const joinPoints = (points: ChartPoint[]) => points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");

/** A line with a gap at missing values. A point without neighbors shows as a dot. */
export function ChartLine({
  points,
  color,
  dashed = false,
  cased = false,
}: {
  points: (ChartPoint | null)[];
  color: string;
  dashed?: boolean;
  /** Adds an edge in the color of the card, for lines that cross bars. */
  cased?: boolean;
}) {
  return runs(points).map((part, index) => {
    if (part.length === 1) return <circle key={index} cx={part[0][0]} cy={part[0][1]} r={2.5} fill={color} />;
    const line = { d: `M${joinPoints(part)}`, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" } as const;
    return (
      <React.Fragment key={index}>
        {cased && <path {...line} strokeWidth={6} className="stroke-card" />}
        <path {...line} stroke={color} strokeWidth={2} strokeDasharray={dashed ? "2 6" : undefined} />
      </React.Fragment>
    );
  });
}

/** The space between a line and `base`. */
export const areaPath = (points: (ChartPoint | null)[], base: number) =>
  runs(points)
    .map((part) => `M${joinPoints([[part[0][0], base], ...part, [part[part.length - 1][0], base]])}Z`)
    .join("");

/** A dot with a ring that lifts it off the lines and bars behind it. */
export function ChartDot({ x, y, color, radius = 5 }: { x: number; y: number; color: string; radius?: number }) {
  return <circle cx={x} cy={y} r={radius} fill={color} strokeWidth={2} className="stroke-card" />;
}

const gap = 2;

/** Size of one bar and of all bars of a band together. */
export function barSizes(width: number, lanes: number) {
  const size = Math.max(1, Math.min(40, (width - gap * (lanes - 1)) / Math.max(1, lanes)));
  return { size, spread: size * lanes + gap * (lanes - 1) };
}

export const sumOf = (values: (number | null)[], sign: 1 | -1) =>
  values.reduce<number>((sum, value) => (value !== null && value * sign > 0 ? sum + value : sum), 0);

/** Bars side by side or on top of each other. Negative values go the other way from zero. */
export function ChartBars({
  rows,
  colors,
  band,
  at,
  stacked = false,
  lying = false,
}: {
  /** The values of each band, in the order of the colors. */
  rows: (number | null)[][];
  colors: string[];
  band: ReturnType<typeof bands>;
  at: (value: number) => number;
  stacked?: boolean;
  lying?: boolean;
}) {
  const { size, spread } = barSizes(band.width, stacked ? 1 : colors.length);
  return rows.map((values, row) => {
    const start = band.at(row) + (band.width - spread) / 2;
    return values.map((value, lane) => {
      if (!value) return null;
      const way = Math.sign(value) * (lying ? 1 : -1);
      const from = stacked ? sumOf(values.slice(0, lane), value > 0 ? 1 : -1) : 0;
      const isLast = !stacked || sumOf(values.slice(lane + 1), value > 0 ? 1 : -1) === 0;
      let base = at(from) + (from === 0 ? 0 : way * gap);
      let end = at(from + value);
      // Very small values keep a visible sliver.
      if (stacked && (end - base) * way < 1) base = end - way;
      if (!stacked && (end - base) * way < 2) end = base + way * 2;
      return (
        <path
          key={`${row}-${lane}`}
          d={barPath({
            base,
            end,
            start: start + (stacked ? 0 : lane * (size + gap)),
            size,
            lying,
            corner: isLast ? 4 : 0,
          })}
          fill={colors[lane]}
        />
      );
    });
  });
}

/**
 * A slice around `center`, or a part of a ring when `inner` is above zero. `start` and `share` are parts of a full
 * turn from the top. Its straight edges stay one pixel away from its neighbors.
 */
export function arcPath({
  center: [x, y],
  outer,
  inner,
  start,
  share,
}: {
  center: ChartPoint;
  outer: number;
  inner: number;
  start: number;
  share: number;
}) {
  const from = start * 2 * Math.PI;
  const angle = share * 2 * Math.PI;
  const at = (radius: number, turn: number) =>
    `${(x + Math.sin(turn) * radius).toFixed(2)} ${(y - Math.cos(turn) * radius).toFixed(2)}`;
  const edge = (radius: number) => Math.min(1 / radius, angle * 0.35);
  const large = angle > Math.PI ? 1 : 0;
  const arc = `M${at(outer, from + edge(outer))}A${outer} ${outer} 0 ${large} 1 ${at(outer, from + angle - edge(outer))}`;
  if (inner === 0) return `${arc}L${at(Math.min(outer / 2, 1 / Math.sin(angle / 2)), from + angle / 2)}Z`;
  return `${arc}L${at(inner, from + angle - edge(inner))}A${inner} ${inner} 0 ${large} 0 ${at(inner, from + edge(inner))}Z`;
}

/** Places a `ChartTooltip` beside a mark of some width, on the side with more room. */
export const besideMark = (middle: number, half: number, width: number) =>
  middle > width / 2 ? { x: middle - half, width: 0 } : { x: middle + half, width: Infinity };

/* Parts of a whole */

export type ChartShare = {
  label: string;
  value: number;
  /** Any CSS color. Colors follow the order of the data when this is left out. */
  color?: string;
};

/** Adds the color and the share of each part. Past `limit`, the smallest parts become one neutral part at the end. */
export function toShares(data: ChartShare[], limit: number, other: string) {
  const parts = data.map((part) => ({ ...part, value: Number.isFinite(part.value) ? Math.max(0, part.value) : 0 }));
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const largest = parts.length > limit ? [...parts].sort((a, b) => b.value - a.value).slice(0, limit - 1) : parts;
  const kept = parts
    .filter((part) => largest.includes(part))
    .map((part, index) => ({ ...part, color: chartColor(index, part.color) }));
  const rest = total - kept.reduce((sum, part) => sum + part.value, 0);
  if (kept.length < parts.length) kept.push({ label: other, value: rest, color: "var(--mark)" });
  return { total, shares: kept.map((part) => ({ ...part, share: total > 0 ? part.value / total : 0 })) };
}

export type PaintedShare = ReturnType<typeof toShares>["shares"][number];

/** A legend that also names the amounts. It is hidden from screen readers, which read the table of the chart. */
export function ShareLegend({
  shares,
  format,
  active,
  onActiveChange,
  className,
}: {
  shares: PaintedShare[];
  format: (value: number, index: number) => string;
  active: number | null;
  onActiveChange: (index: number | null) => void;
  className?: string;
}) {
  return (
    <ul
      aria-hidden
      className={cn("divide-y divide-divider text-sm", className)}
      onPointerLeave={() => onActiveChange(null)}
    >
      {shares.map((part, index) => (
        <li
          key={part.label}
          onPointerEnter={() => onActiveChange(index)}
          className={cn(
            "flex items-baseline gap-2 py-1.75 transition-opacity duration-140",
            active !== null && active !== index && "opacity-50",
          )}
        >
          <ChartKey color={part.color} />
          <span className="min-w-0 wrap-anywhere">{part.label}</span>
          <span className="ms-auto ps-3 font-medium tabular-nums">{format(part.value, index)}</span>
          <span className="w-10 shrink-0 text-end text-muted-foreground tabular-nums">{formatShare(part.share)}</span>
        </li>
      ))}
    </ul>
  );
}

/* Amounts as color */

const strengths = [9, 23, 38, 53, 68, 100];

/** One hue from light to dark in six steps. `share` runs from 0 to 1. */
export const amountColor = (share: number, color = "var(--chart-1)") =>
  `color-mix(in oklab, ${color} ${strengths[amountStep(share)]}%, var(--card))`;

const amountStep = (share: number) => Math.min(strengths.length - 1, Math.max(0, Math.floor(share * strengths.length)));

/** Class for text on top of `amountColor`. */
export const amountText = (share: number) =>
  amountStep(share) === strengths.length - 1 ? "text-card" : "text-foreground";

export const amountShares = strengths.map((_, index) => (index + 0.5) / strengths.length);

/** The colors of a scale between its lowest and highest value. */
export function AmountLegend({
  colors,
  low,
  high,
  className,
}: {
  colors: string[];
  low: string;
  high: string;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("flex items-center gap-2 text-xs text-muted-foreground tabular-nums", className)}>
      {low}
      <span className="flex gap-0.5">
        {colors.map((color, index) => (
          <span
            key={index}
            className="h-2.5 w-4 first:rounded-s-[3px] last:rounded-e-[3px]"
            style={{ backgroundColor: color }}
          />
        ))}
      </span>
      {high}
    </div>
  );
}

/* Reading */

const arrows: Record<string, [number, number] | undefined> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

/** `useChartCursor` for cells, where the arrow keys move in two directions. */
export function useCellCursor(
  count: number,
  indexAt: (x: number, y: number) => number | null,
  label: string,
  /** The cell that many steps across and down. Numbers out of range are ignored. */
  move: (index: number, across: number, down: number) => number,
) {
  const cursor = useChartCursor(count, indexAt, label);
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = arrows[event.key];
    if (!step || cursor.active === null) return cursor.cursorProps.onKeyDown(event);
    event.preventDefault();
    const next = move(cursor.active, ...step);
    if (next >= 0 && next < count) cursor.setActive(next);
  };
  return { ...cursor, cursorProps: { ...cursor.cursorProps, onKeyDown } };
}

/* Nothing to draw */

export type ChartWaiting = {
  /** Shows quiet shapes in place of the drawing. */
  loading?: boolean;
  /** Shown when there is no data. */
  empty?: React.ReactNode;
};

const columns = ["46%", "64%", "52%", "78%", "60%", "88%", "70%"];
const places = [
  [8, 72],
  [19, 58],
  [27, 66],
  [38, 44],
  [47, 52],
  [58, 34],
  [66, 46],
  [77, 26],
  [89, 18],
];

/** Takes the place of the drawing while the data loads, or when there is none. */
export function ChartBlank({
  loading = false,
  empty,
  shape = "columns",
}: ChartWaiting & { shape?: "columns" | "rows" | "ring" | "dots" }) {
  const words = useTexts(chartWords);
  if (!loading)
    return (
      <div className="absolute inset-0 grid place-items-center text-center text-sm text-balance text-muted-foreground">
        {empty === undefined ? words.empty : empty}
      </div>
    );
  return (
    <div className="absolute inset-0">
      <span role="status" className="sr-only">
        {words.loading}
      </span>
      {shape === "dots" && (
        <span className="relative block h-full border-b border-input">
          {places.map(([left, top]) => (
            <span
              key={left}
              className="skeleton absolute size-3 rounded-full"
              style={{ left: `${left}%`, top: `${top}%` }}
            />
          ))}
        </span>
      )}
      {shape === "ring" && (
        <span className="skeleton mx-auto block aspect-square h-full rounded-full [mask:radial-gradient(closest-side,transparent_70%,black_calc(70%+0.5px))]" />
      )}
      {shape === "columns" && (
        <span className="flex h-full items-end justify-around gap-2 border-b border-input">
          {columns.map((size, index) => (
            <span key={index} className="skeleton w-full max-w-10 rounded-b-none" style={{ height: size }} />
          ))}
        </span>
      )}
      {shape === "rows" && (
        <span className="flex h-full flex-col justify-around gap-2">
          {columns.slice(0, 5).map((size, index) => (
            <span key={index} className="skeleton block h-4" style={{ width: size }} />
          ))}
        </span>
      )}
    </div>
  );
}
