"use client";

import * as React from "react";
import {
  bands,
  Chart,
  ChartTooltip,
  chartWords,
  formatNumber,
  scale,
  useChartCursor,
  type ChartSize,
} from "@/components/elegance/chart";
import {
  areaPath,
  ChartBars,
  ChartDot,
  ChartLine,
  plotClass,
  type ChartPoint,
} from "@/components/elegance/chart-extra";
import { useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type SparklineProps = {
  /** Says what the values are. Read out by screen readers. */
  label: string;
  /** From first to last. Use null for a missing value. */
  values: (number | null)[];
  /** The name of each value, such as its month. With names, values can be read by pointer and arrow keys. */
  names?: string[];
  type?: "line" | "area" | "bars";
  /** Any CSS color. */
  color?: string;
  format?: (value: number) => string;
  height?: number;
  /** Receives the index that is being read, or null. Show the value nearby, because the tooltip is then left out. */
  onActiveChange?: (index: number | null) => void;
  /** Sets the width. It fills its container without one. */
  className?: string;
};

/** A small chart without a scale. Place it beside the figure it belongs to. */
export function Sparkline({
  label,
  values,
  names,
  format = formatNumber,
  height = 36,
  className,
  ...options
}: SparklineProps) {
  const words = useTexts(chartWords);
  const known = values.filter((value) => value !== null);
  const summary: [string, number | undefined][] = [
    [words.first, known[0]],
    [words.lowest, known.length ? Math.min(...known) : undefined],
    [words.highest, known.length ? Math.max(...known) : undefined],
    [words.latest, known[known.length - 1]],
  ];
  const write = (value?: number | null) => (value === undefined || value === null ? words.noData : format(value));
  return (
    <Chart
      label={label}
      height={height}
      className={cn("shrink-0", className)}
      table={{
        head: ["", label],
        rows: names
          ? names.map((name, index) => [name, write(values[index])])
          : summary.map(([name, value]) => [name, write(value)]),
      }}
    >
      {(size) => <Plot {...{ size, label, values, names, write }} {...options} />}
    </Chart>
  );
}

type PlotProps = Pick<SparklineProps, "label" | "values" | "names" | "type" | "color" | "onActiveChange"> & {
  size: ChartSize;
  write: (value?: number | null) => string;
};

function Plot({
  size,
  label,
  values,
  names,
  type = "line",
  color = "var(--chart-1)",
  onActiveChange,
  write,
}: PlotProps) {
  const { width, height } = size;
  const known = values.filter((value) => value !== null);
  const low = Math.min(...known);
  const high = Math.max(...known);
  const bars = type === "bars";
  const band = bands(values.length, [0, width], values.length > 1 ? 2 / (width / values.length) : 0);
  const atX = (index: number) =>
    bars
      ? band.at(index) + band.width / 2
      : values.length === 1
        ? width - 5
        : scale([0, values.length - 1], [1, width - 5])(index);
  const atY = bars
    ? scale([Math.min(0, low), Math.max(0, high) || (low < 0 ? 0 : 1)], [height, 0])
    : scale([low, high], [height - 5, 5]);
  const points = values.map((value, index): ChartPoint | null => (value === null ? null : [atX(index), atY(value)]));
  const last = values.findLastIndex((value) => value !== null);

  const { active, cursorProps } = useChartCursor(
    values.length,
    (pointer) => {
      const place = bars
        ? Math.floor(pointer / band.step)
        : Math.round((pointer / Math.max(1, width - 5)) * (values.length - 1));
      return Math.min(values.length - 1, Math.max(0, place));
    },
    label,
  );
  React.useEffect(() => onActiveChange?.(active), [active, onActiveChange]);
  if (known.length === 0) return null;

  const marked = active ?? last;
  const point = points[marked];

  return (
    <div className={plotClass} {...(names ? cursorProps : {})}>
      <svg width={width} height={height} className="block overflow-visible" aria-hidden>
        {bars ? (
          <>
            <g opacity={0.45}>
              <ChartBars
                rows={values.map((value, index) => [index === marked ? null : value])}
                colors={[color]}
                band={band}
                at={atY}
              />
            </g>
            <ChartBars
              rows={values.map((value, index) => [index === marked ? value : null])}
              colors={[color]}
              band={band}
              at={atY}
            />
          </>
        ) : (
          <>
            {type === "area" && <path d={areaPath(points, height)} fill={color} opacity={0.12} />}
            <ChartLine points={points} color={color} />
            {point && <ChartDot x={point[0]} y={point[1]} color={color} radius={4} />}
          </>
        )}
      </svg>
      {names && active !== null && !onActiveChange && (
        <ChartTooltip
          x={atX(active)}
          y={height / 2}
          width={width}
          title={names[active]}
          rows={[{ value: write(values[active]) }]}
        />
      )}
    </div>
  );
}
