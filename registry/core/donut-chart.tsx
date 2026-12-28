"use client";

import * as React from "react";
import { Chart, ChartTooltip, chartWords, formatNumber, useChartCursor } from "@/components/elegance/chart";
import {
  arcPath,
  ChartBlank,
  formatShare,
  plotClass,
  ShareLegend,
  textWidth,
  toShares,
  type ChartShare,
  type ChartWaiting,
} from "@/components/elegance/chart-extra";
import { useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

export type DonutChartProps = ChartWaiting & {
  /** Says what the chart shows. Read out by screen readers. */
  label: string;
  /** From the top, clockwise. Past six, the smallest ones are added up as one. */
  data: ChartShare[];
  /** Fills the ring. The total is then left out. */
  pie?: boolean;
  /** Written under the total, such as "Bookings". */
  totalLabel?: string;
  /** Name of the part that holds the smallest ones. */
  other?: string;
  format?: (value: number) => string;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
};

export function DonutChart({
  label,
  data,
  pie = false,
  totalLabel,
  other,
  format = formatNumber,
  size = 184,
  loading,
  empty,
  className,
}: DonutChartProps) {
  const words = useTexts(chartWords, { total: totalLabel, other });
  const { total, shares } = toShares(data, 6, words.other);
  const outer = size / 2;
  const inner = pie ? 0 : outer * 0.72;
  const starts = shares.map((_, index) => shares.slice(0, index).reduce((sum, part) => sum + part.share, 0));

  const { active, setActive, cursorProps } = useChartCursor(
    shares.length,
    (x, y) => {
      const far = Math.hypot(x - outer, y - outer);
      if (far > outer + 6 || far < inner - 10) return null;
      const turn = (Math.atan2(x - outer, outer - y) / (2 * Math.PI) + 1) % 1;
      const found = shares.findIndex((part, index) => turn >= starts[index] && turn < starts[index] + part.share);
      return found < 0 ? null : found;
    },
    label,
  );
  const read = active === null ? undefined : shares[active];
  const figure = format(read ? read.value : total);
  const turn = active === null ? 0 : (starts[active] + shares[active].share / 2) * 2 * Math.PI;

  return (
    <div className={cn("@container w-full min-w-0", className)}>
      <div
        className={cn(
          "grid items-center justify-items-center gap-x-8 gap-y-4",
          (loading || data.length > 0) && "@sm:grid-cols-[auto_minmax(0,1fr)]",
        )}
      >
        <Chart
          label={label}
          height={size}
          className="shrink-0"
          style={{ width: size }}
          table={{
            head: ["", words.total, words.share],
            rows: shares.map((part) => [part.label, format(part.value), formatShare(part.share)]),
          }}
        >
          {() =>
            loading || data.length === 0 ? (
              <ChartBlank loading={loading} empty={empty} shape="ring" />
            ) : (
              <div className={cn(plotClass, "rounded-full")} {...cursorProps}>
                <svg width={size} height={size} className="block" aria-hidden>
                  {total === 0 && <Ring outer={outer} inner={inner} className="fill-divider" />}
                  {shares.map((part, index) => {
                    if (part.share === 0) return null;
                    const shape = {
                      fill: part.color,
                      className: cn(
                        "transition-opacity duration-140",
                        active !== null && active !== index && "opacity-45",
                      ),
                    };
                    return part.share === 1 ? (
                      <Ring key={part.label} outer={outer} inner={inner} {...shape} />
                    ) : (
                      <path
                        key={part.label}
                        d={arcPath({ center: [outer, outer], outer, inner, start: starts[index], share: part.share })}
                        {...shape}
                      />
                    );
                  })}
                </svg>
                {pie ? (
                  read && (
                    <ChartTooltip
                      x={outer + Math.sin(turn) * outer * 0.6}
                      y={outer - Math.cos(turn) * outer * 0.6}
                      width={size}
                      title={read.label}
                      rows={[{ value: `${figure}, ${formatShare(read.share)}` }]}
                    />
                  )
                ) : (
                  <div
                    role="status"
                    className="pointer-events-none absolute inset-0 grid place-content-center text-center"
                  >
                    <span
                      className={cn(
                        "font-semibold tabular-nums",
                        textWidth(figure, 24) < inner * 2 - 24
                          ? "text-2xl tracking-tight"
                          : textWidth(figure, 18) < inner * 2 - 20
                            ? "text-lg"
                            : "text-sm",
                      )}
                    >
                      {figure}
                    </span>
                    <span
                      className="line-clamp-2 text-sm text-balance text-muted-foreground"
                      style={{ maxWidth: inner * 1.6 }}
                    >
                      {read ? read.label : words.total}
                    </span>
                  </div>
                )}
              </div>
            )
          }
        </Chart>
        {!loading && data.length > 0 && (
          <ShareLegend
            shares={shares}
            format={(value) => format(value)}
            active={active}
            onActiveChange={setActive}
            className="w-full"
          />
        )}
        {loading && <LegendShapes />}
      </div>
    </div>
  );
}

function LegendShapes() {
  return (
    <div aria-hidden className="grid w-full gap-4">
      {["72%", "54%", "63%", "47%"].map((width) => (
        <span key={width} className="skeleton block h-3.5" style={{ width }} />
      ))}
    </div>
  );
}

function Ring({ outer, inner, ...props }: React.ComponentProps<"path"> & { outer: number; inner: number }) {
  const circle = (radius: number) =>
    `M${outer} ${outer - radius}a${radius} ${radius} 0 1 1 0 ${radius * 2}a${radius} ${radius} 0 1 1 0 ${radius * -2}Z`;
  return <path d={circle(outer) + (inner > 0 ? circle(inner) : "")} fillRule="evenodd" {...props} />;
}
