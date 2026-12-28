"use client";

import * as React from "react";
import {
  axisWidth,
  Chart,
  chartColor,
  type ChartRow,
  type ChartSeries,
  type ChartSize,
  ChartTooltip,
  chartWords,
  ChartXAxis,
  ChartYAxis,
  formatNumber,
  niceTicks,
  scale,
  useChartCursor,
} from "@/components/elegance/chart";
import { ChartBlank, type ChartWaiting } from "@/components/elegance/chart-extra";
import { useTexts } from "@/components/elegance/translation";

export type LineChartProps = ChartWaiting & {
  /** Says what the chart shows. Read out by screen readers. */
  label: string;
  data: ChartRow[];
  /** Property of each row that holds its label, such as a month. */
  x: string;
  series: (ChartSeries & { dashed?: boolean })[];
  /** Fills the space under the lines. Best with one series. */
  area?: boolean;
  /** Starts the scale at zero. Turn it off to show small changes. */
  fromZero?: boolean;
  format?: (value: number) => string;
  height?: number;
  className?: string;
};

export function LineChart({
  label,
  data,
  x,
  series,
  format = formatNumber,
  height,
  loading,
  empty,
  className,
  ...options
}: LineChartProps) {
  const words = useTexts(chartWords);
  const colors = series.map((entry, index) => chartColor(index, entry.color));
  const blank = loading || data.every((row) => series.every((entry) => typeof row[entry.key] !== "number"));
  return (
    <Chart
      label={label}
      height={height}
      className={className}
      legend={series.map((entry, index) => ({ label: entry.label, color: colors[index], dashed: entry.dashed }))}
      table={{
        head: ["", ...series.map((entry) => entry.label)],
        rows: data.map((row) => [
          String(row[x]),
          ...series.map((entry) =>
            typeof row[entry.key] === "number" ? format(row[entry.key] as number) : words.noData,
          ),
        ]),
      }}
    >
      {(size) =>
        blank ? (
          <ChartBlank loading={loading} empty={empty} />
        ) : (
          <Plot
            size={size}
            label={label}
            data={data}
            x={x}
            series={series}
            colors={colors}
            format={format}
            {...options}
          />
        )
      }
    </Chart>
  );
}

type PlotProps = Omit<LineChartProps, "height" | "className" | "format" | keyof ChartWaiting> & {
  size: ChartSize;
  colors: string[];
  format: (value: number) => string;
};

function Plot({ size, label, data, x, series, colors, format, area = false, fromZero = true }: PlotProps) {
  const values = data
    .flatMap((row) => series.map((entry) => row[entry.key]))
    .filter((value) => typeof value === "number");
  const low = Math.min(...values);
  const ticks = niceTicks(fromZero ? Math.min(0, low) : low, Math.max(...values));
  const left = axisWidth(ticks, format);
  const right = size.width - 8;
  const bottom = size.height - 26;
  const atX = scale([0, Math.max(1, data.length - 1)], [left + 4, right]);
  const atY = scale([ticks[0], ticks[ticks.length - 1]], [bottom, 8]);

  const { active, cursorProps } = useChartCursor(
    data.length,
    (pointer) =>
      Math.min(
        data.length - 1,
        Math.max(0, Math.round(((pointer - left - 4) / (right - left - 4)) * (data.length - 1))),
      ),
    label,
  );

  // A missing value ends a stretch. Each stretch is drawn on its own.
  const stretches = (key: string) => {
    const found: [number, number][][] = [[]];
    data.forEach((row, index) => {
      const value = row[key];
      if (typeof value === "number") found[found.length - 1].push([atX(index), atY(value)]);
      else found.push([]);
    });
    return found.filter((points) => points.length > 0);
  };
  const through = (points: [number, number][]) =>
    points.map(([left, top]) => `${left.toFixed(1)} ${top.toFixed(1)}`).join("L");
  const linePath = (key: string) =>
    stretches(key)
      .map((points) => `M${through(points)}`)
      .join("");
  const single = (key: string) => stretches(key).flatMap((points) => (points.length === 1 ? points : []));
  const ground = ticks.includes(0) ? atY(0) : bottom;
  const areaPath = (key: string) =>
    stretches(key)
      .map((points) => `M${points[0][0]} ${ground}L${through(points)}L${points[points.length - 1][0]} ${ground}Z`)
      .join("");

  const row = active === null ? null : data[active];
  const shown = row
    ? series.flatMap((entry, index) =>
        typeof row[entry.key] === "number" ? [{ entry, color: colors[index], value: row[entry.key] as number }] : [],
      )
    : [];

  return (
    <div className="focus-ring absolute inset-0 rounded-sm" {...cursorProps}>
      <svg width={size.width} height={size.height} className="block overflow-visible" aria-hidden>
        <ChartYAxis ticks={ticks} y={atY} left={left} right={right} format={format} />
        <ChartXAxis labels={data.map((entry) => String(entry[x]))} x={atX} y={size.height - 4} width={right - left} />
        {area &&
          series.map(
            (entry, index) =>
              !entry.dashed && <path key={entry.key} d={areaPath(entry.key)} fill={colors[index]} opacity={0.1} />,
          )}
        {active !== null && (
          <line
            x1={atX(active)}
            x2={atX(active)}
            y1={8}
            y2={bottom}
            shapeRendering="crispEdges"
            className="stroke-mark"
          />
        )}
        {series.map((entry, index) => (
          <path
            key={entry.key}
            d={linePath(entry.key)}
            fill="none"
            stroke={colors[index]}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeDasharray={entry.dashed ? "2 6" : undefined}
          />
        ))}
        {series.map((entry, index) =>
          single(entry.key).map(([left, top]) => (
            <circle key={`${entry.key} ${left}`} cx={left} cy={top} r={3} fill={colors[index]} />
          )),
        )}
        {shown.map(({ entry, color, value }) => (
          <circle
            key={entry.key}
            cx={atX(active ?? 0)}
            cy={atY(value)}
            r={4.5}
            fill={color}
            strokeWidth={2}
            className="stroke-card"
          />
        ))}
      </svg>
      {row && shown.length > 0 && (
        <ChartTooltip
          x={atX(active ?? 0)}
          y={Math.min(...shown.map(({ value }) => atY(value))) + 4}
          width={size.width}
          title={String(row[x])}
          rows={shown.map(({ entry, color, value }) => ({
            label: series.length > 1 ? entry.label : undefined,
            value: format(value),
            color: series.length > 1 ? color : undefined,
          }))}
        />
      )}
    </div>
  );
}
