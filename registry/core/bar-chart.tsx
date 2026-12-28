"use client";

import * as React from "react";
import {
  bands,
  Chart,
  type ChartRow,
  type ChartSeries,
  type ChartSize,
  ChartTooltip,
  chartWords,
  formatNumber,
  scale,
  useChartCursor,
} from "@/components/elegance/chart";
import {
  BandAxis,
  BandHighlight,
  bandLabels,
  barSizes,
  besideMark,
  ChartBars,
  ChartBlank,
  formatShare,
  paintSeries,
  plotClass,
  readValue,
  RowHighlight,
  shorten,
  shortNumber,
  sumOf,
  textWidth,
  ValueAxis,
  widestText,
  zeroTicks,
  type ChartWaiting,
} from "@/components/elegance/chart-extra";
import { useTexts } from "@/components/elegance/translation";

export type BarChartProps = ChartWaiting & {
  /** Says what the chart shows. Read out by screen readers. */
  label: string;
  data: ChartRow[];
  /** Property of each row that holds its label, such as a month. */
  x: string;
  series: ChartSeries[];
  /** Several series side by side, on top of each other, or as shares of 100%. */
  layout?: "grouped" | "stacked" | "share";
  /** Bars run from left to right. Best for long names. */
  horizontal?: boolean;
  /** Writes the amount at the end of each bar, in place of the scale. Needs room, so the scale returns when it is tight. */
  values?: boolean;
  /** Keys of series to leave out. The others keep their colors. */
  hidden?: string[];
  format?: (value: number) => string;
  /** A shorter form for the scale, such as "$20K". */
  formatTick?: (value: number) => string;
  /** Horizontal charts grow with their rows when this is left out. */
  height?: number;
  className?: string;
};

export function BarChart({
  label,
  data: given,
  x,
  series: all,
  layout = "grouped",
  horizontal = false,
  values = false,
  hidden,
  format = formatNumber,
  formatTick = format === formatNumber ? shortNumber : format,
  height,
  loading,
  empty,
  className,
}: BarChartProps) {
  const words = useTexts(chartWords);
  const { data, series } = paintSeries(given, all, hidden, words.other);
  const rows = data.map((row) => series.map((entry) => readValue(row, entry.key)));
  const names = data.map((row) => String(row[x]));
  const hasTotal = layout === "stacked" && series.length > 1;
  const blank = loading || rows.every((row) => row.every((value) => value === null));
  const lanes = layout === "grouped" ? series.length : 1;
  const total = (row: (number | null)[]) => sumOf(row, 1) + sumOf(row, -1);
  const Plot = horizontal ? Lying : Upright;

  return (
    <Chart
      label={label}
      height={
        height ??
        (horizontal ? Math.max(1, blank ? 5 : data.length) * (24 + lanes * 16) + (values ? 0 : 26) : undefined)
      }
      className={className}
      legend={series.map((entry) => ({ label: entry.label, color: entry.color }))}
      table={{
        head: ["", ...series.map((entry) => entry.label), ...(hasTotal ? [words.total] : [])],
        rows: rows.map((row, index) => [
          names[index],
          ...row.map((value) => (value === null ? words.noData : format(value))),
          ...(hasTotal ? [format(total(row))] : []),
        ]),
      }}
    >
      {(size) =>
        blank ? (
          <ChartBlank loading={loading} empty={empty} shape={horizontal ? "rows" : "columns"} />
        ) : (
          <Plot {...{ size, label, names, series, rows, layout, values, format, formatTick, total }} />
        )
      }
    </Chart>
  );
}

type PlotProps = {
  size: ChartSize;
  label: string;
  names: string[];
  series: (ChartSeries & { color: string })[];
  rows: (number | null)[][];
  layout: "grouped" | "stacked" | "share";
  values: boolean;
  format: (value: number) => string;
  formatTick: (value: number) => string;
  total: (row: (number | null)[]) => number;
};

/** What is drawn, how far it reaches, and the amounts to write at the ends. */
function measure({ rows, series, layout, format, formatTick, total }: PlotProps) {
  const stacked = layout !== "grouped";
  const share = layout === "share";
  const drawn = share
    ? rows.map((row) => row.map((value) => (value !== null && value > 0 ? value / sumOf(row, 1) : null)))
    : rows;
  const reach = drawn.flatMap((row) => (stacked ? [sumOf(row, 1), sumOf(row, -1)] : row.map((value) => value ?? 0)));
  const ends = rows.map((row) => {
    if (!stacked) return row.map((value) => (value === null ? null : { at: value, text: format(value) }));
    return row.every((value) => value === null)
      ? []
      : [{ at: sumOf(row, 1) || sumOf(row, -1), text: format(total(row)) }];
  });
  return {
    stacked,
    share,
    drawn,
    reach,
    ends,
    lanes: stacked ? 1 : series.length,
    texts: ends.flat().flatMap((end) => (end ? [end.text] : [])),
    ticks: (count: number) => (share ? [0, 0.25, 0.5, 0.75, 1] : zeroTicks(reach, count)),
    write: share ? formatShare : formatTick,
  };
}

function Reading({
  row,
  x,
  y,
  width,
  names,
  series,
  rows,
  layout,
  format,
  total,
}: PlotProps & { row: number; x: number; y: number; width: number }) {
  const words = useTexts(chartWords);
  const whole = sumOf(rows[row], 1);
  return (
    <ChartTooltip
      x={x}
      y={y}
      width={width}
      title={names[row]}
      rows={[
        ...series.map((entry, index) => {
          const value = rows[row][index];
          const text = value === null ? words.noData : format(value);
          return {
            label: series.length > 1 ? entry.label : undefined,
            color: series.length > 1 ? entry.color : undefined,
            value:
              layout === "share" && value !== null && whole > 0
                ? `${text}, ${formatShare(Math.max(0, value) / whole)}`
                : text,
          };
        }),
        ...(layout === "stacked" && series.length > 1 ? [{ label: words.total, value: format(total(rows[row])) }] : []),
      ]}
    />
  );
}

function Upright(props: PlotProps) {
  const { size, label, names, series, values } = props;
  const { stacked, share, drawn, reach, ends, lanes, texts, ticks: ticksFor, write } = measure(props);
  const right = size.width;

  const bare = bands(names.length, [0, right]);
  const room = stacked || lanes === 1 ? bare.step : barSizes(bare.width, lanes).size + 2;
  const written = values && !share && widestText(texts) + 4 <= room;

  const ticks = ticksFor(Math.max(2, Math.round(size.height / 56)));
  const left = written ? 0 : widestText(ticks.map(write)) + 12;
  const band = bands(names.length, [left, right]);
  const { lines, deep } = bandLabels(names, band.step);
  const bottom = size.height - (deep ? 40 : 26);
  const low = Math.min(...reach);
  const atY = written
    ? scale([Math.min(0, low), Math.max(0, ...reach) || (low < 0 ? 0 : 1)], [bottom - (low < 0 ? 20 : 0), 20])
    : scale([ticks[0], ticks[ticks.length - 1]], [bottom, 8]);
  const middle = (index: number) => band.at(index) + band.width / 2;
  const bars = barSizes(band.width, lanes);

  const { active, cursorProps } = useChartCursor(
    names.length,
    (pointer) => Math.min(names.length - 1, Math.max(0, Math.floor((pointer - left) / band.step))),
    label,
  );

  return (
    <div className={plotClass} {...cursorProps}>
      <svg width={size.width} height={size.height} className="block overflow-visible" aria-hidden>
        {active !== null && active < names.length && (
          <BandHighlight x={left + active * band.step} y={0} width={band.step} height={bottom} />
        )}
        <ValueAxis ticks={written ? [0] : ticks} at={atY} from={left} to={right} format={written ? undefined : write} />
        <BandAxis lines={lines} at={middle} y={bottom + 20} left={left - 8} right={right} />
        <ChartBars rows={drawn} colors={series.map((entry) => entry.color)} band={band} at={atY} stacked={stacked} />
        {written &&
          ends.map((row, index) =>
            row.map(
              (end, lane) =>
                end && (
                  <text
                    key={`${index}-${lane}`}
                    x={middle(index) - bars.spread / 2 + lane * (bars.size + 2) + bars.size / 2}
                    y={atY(end.at) + (end.at < 0 ? 16 : -7)}
                    textAnchor="middle"
                    className="fill-foreground text-xs font-medium tabular-nums"
                  >
                    {end.text}
                  </text>
                ),
            ),
          )}
      </svg>
      {active !== null && active < names.length && (
        <Reading
          {...props}
          row={active}
          {...besideMark(middle(active), bars.spread / 2, size.width)}
          y={Math.max(
            24,
            atY(Math.max(0, ...drawn[active].map((value) => value ?? 0), stacked ? sumOf(drawn[active], 1) : 0)),
          )}
        />
      )}
    </div>
  );
}

function Lying(props: PlotProps) {
  const { size, label, names, series, values } = props;
  const { stacked, share, drawn, reach, ends, lanes, texts, ticks: ticksFor, write } = measure(props);
  const written = values && !share;

  // Long names move above their bars, where they have the full width.
  const nameWidth = widestText(names, 13);
  const above = nameWidth > size.width * 0.38;
  const left = above ? 0 : nameWidth + 12;
  const bottom = size.height - (written ? 0 : 26);
  const band = bands(names.length, [0, bottom], above ? 0.2 : 0.4);
  const bars = barSizes(above ? band.width - 20 : band.width, lanes);
  const barBand = above ? { ...band, width: band.width - 20, at: (index: number) => band.at(index) + 20 } : band;

  const low = Math.min(0, ...reach);
  const longest = widestText(texts) + 8;
  const roughTicks = ticksFor(4);
  const tickRoom = widestText(roughTicks.map(write));
  const ticks =
    share && size.width < 360
      ? [0, 0.5, 1]
      : ticksFor(Math.max(1, Math.min(6, Math.floor((size.width - left) / (tickRoom + 36)))));
  const atX = written
    ? scale(
        [low, Math.max(0, ...reach) || (low < 0 ? 0 : 1)],
        [left + (low < 0 ? longest : 0), size.width - (Math.max(...reach) > 0 || low === 0 ? longest : 0)],
      )
    : scale(
        [ticks[0], ticks[ticks.length - 1]],
        [above ? textWidth(write(ticks[0])) / 2 : left, size.width - textWidth(write(ticks[ticks.length - 1])) / 2],
      );

  const { active, cursorProps } = useChartCursor(
    names.length,
    (_, pointer) => Math.min(names.length - 1, Math.max(0, Math.floor(pointer / band.step))),
    label,
  );
  const barTop = (index: number) => barBand.at(index) + (barBand.width - bars.spread) / 2;

  return (
    <div className={plotClass} {...cursorProps}>
      <svg width={size.width} height={size.height} className="block overflow-visible" aria-hidden>
        {active !== null && active < names.length && (
          <RowHighlight y={active * band.step} width={size.width} height={band.step} />
        )}
        {!(above && written && low === 0) && (
          <ValueAxis
            ticks={written ? [0] : ticks}
            at={atX}
            from={0}
            to={bottom}
            format={written ? undefined : write}
            lying
          />
        )}
        {names.map((name, index) => (
          <text
            key={index}
            x={above && !written ? 6 + atX(ticks[0]) : 0}
            y={above ? barTop(index) - 7 : band.at(index) + band.width / 2}
            dy={above ? undefined : "0.35em"}
            className="fill-foreground text-[0.8125rem]"
          >
            {shorten(name, size.width, 13)}
          </text>
        ))}
        <ChartBars
          rows={drawn}
          colors={series.map((entry) => entry.color)}
          band={barBand}
          at={atX}
          stacked={stacked}
          lying
        />
        {written &&
          ends.map((row, index) =>
            row.map(
              (end, lane) =>
                end && (
                  <text
                    key={`${index}-${lane}`}
                    x={atX(end.at) + (end.at < 0 ? -7 : 7)}
                    y={barTop(index) + lane * (bars.size + 2) + bars.size / 2}
                    dy="0.35em"
                    textAnchor={end.at < 0 ? "end" : "start"}
                    className="fill-foreground text-xs font-medium tabular-nums"
                  >
                    {end.text}
                  </text>
                ),
            ),
          )}
      </svg>
      {active !== null && active < names.length && (
        <Reading
          {...props}
          row={active}
          x={atX(
            Math.max(0, stacked ? sumOf(drawn[active], 1) : Math.max(...drawn[active].map((value) => value ?? 0))),
          )}
          y={barTop(active) + bars.spread / 2}
          width={size.width}
        />
      )}
    </div>
  );
}
