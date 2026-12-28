"use client";

import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

/** The values of a pair, for screen readers. */
const words = { start: "{value}, start of range", end: "{value}, end of range" };

export type SliderMark = { value: number; label?: React.ReactNode };

export type SliderProps<Value extends number | readonly number[]> = Omit<
  BaseSlider.Root.Props<Value>,
  "className" | "children" | "thumbAlignment"
> & {
  className?: string;
  /** Written above the track, with the value at the end of the line. */
  label?: React.ReactNode;
  /** Names each handle for screen readers. A range needs two, and a slider without a label needs one. */
  handles?: string[];
  marks?: SliderMark[];
  /** Shows the value over a handle while it is pointed at, moved or focused. */
  valueOnHandle?: boolean;
};

/** One handle for a number, two for a pair of numbers. `format` takes the options of `Intl.NumberFormat`. */
export function Slider<Value extends number | readonly number[]>({
  label,
  handles,
  marks,
  valueOnHandle = false,
  className,
  orientation = "horizontal",
  min = 0,
  max = 100,
  ...props
}: SliderProps<Value>) {
  const text = useTexts(words);
  const value = props.value ?? props.defaultValue;
  const count = Array.isArray(value) ? value.length : 1;
  const vertical = orientation === "vertical";
  // The middle of a handle stays half its size away from both ends of the track.
  const place = (at: number) => `calc(0.5625rem + (100% - 1.125rem) * ${(at - min) / (max - min)})`;

  return (
    <BaseSlider.Root<Value>
      thumbAlignment="edge"
      orientation={orientation}
      min={min}
      max={max}
      className={cn(
        "group/slider min-w-0 data-disabled:opacity-45",
        vertical ? "inline-flex h-48 flex-col items-center gap-2" : "w-full",
        className,
      )}
      {...props}
    >
      {label && (
        <div
          className={cn(
            "flex items-baseline justify-between gap-4 text-sm",
            vertical && "order-last flex-col-reverse items-center gap-0",
          )}
        >
          <BaseSlider.Label className="font-semibold">{label}</BaseSlider.Label>
          {!valueOnHandle && <BaseSlider.Value className="tabular-nums" />}
        </div>
      )}
      <div className={cn(vertical && "flex min-h-0 flex-1")}>
        <BaseSlider.Control
          className={cn(
            "flex cursor-pointer touch-none select-none data-disabled:cursor-not-allowed",
            vertical ? "h-full w-9 justify-center" : "h-9 w-full items-center",
          )}
        >
          <BaseSlider.Track className={cn("rounded-full bg-border", vertical ? "h-full w-1" : "h-1 w-full")}>
            <BaseSlider.Indicator className="rounded-full bg-primary" />
            {Array.from({ length: count }, (_, index) => (
              <BaseSlider.Thumb
                key={index}
                index={index}
                aria-label={handles?.[index]}
                getAriaValueText={
                  count === 2
                    ? (formatted) => fill(index === 0 ? text.start : text.end, { value: formatted })
                    : undefined
                }
                className="group/thumb size-4.5 rounded-full border-[1.5px] border-primary bg-card transition-[background-color] duration-120 hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring data-dragging:bg-accent-press"
              >
                {valueOnHandle && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-tooltip px-1.75 py-0.5 text-[0.8125rem] font-medium whitespace-nowrap text-tooltip-foreground tabular-nums opacity-0 transition-opacity duration-120 group-hover/thumb:opacity-100 group-has-focus-visible/thumb:opacity-100 group-data-dragging/thumb:opacity-100"
                  >
                    <BaseSlider.Value>{(formatted) => formatted[index]}</BaseSlider.Value>
                  </span>
                )}
              </BaseSlider.Thumb>
            ))}
          </BaseSlider.Track>
        </BaseSlider.Control>
        {marks && (
          <div
            aria-hidden
            className={cn(
              "relative text-xs text-muted-foreground tabular-nums",
              vertical ? "h-full w-10" : "-mt-1 h-6",
            )}
          >
            {marks.map((mark) => {
              const end = mark.value === min ? "start" : mark.value === max ? "end" : undefined;
              return vertical ? (
                <span
                  key={mark.value}
                  className="absolute flex translate-y-1/2 items-center gap-1.5 leading-none"
                  style={{ bottom: place(mark.value) }}
                >
                  <span className="h-(--dot) w-1.5 bg-mark" />
                  {mark.label}
                </span>
              ) : (
                <React.Fragment key={mark.value}>
                  <span
                    className="absolute top-0 h-1.5 w-(--dot) bg-mark"
                    style={{ insetInlineStart: place(mark.value) }}
                  />
                  <span
                    className={cn(
                      "absolute top-2 whitespace-nowrap",
                      end ? "min-w-4.5 text-center" : "-translate-x-1/2 rtl:translate-x-1/2",
                    )}
                    style={
                      end
                        ? { [end === "start" ? "insetInlineStart" : "insetInlineEnd"]: 0 }
                        : { insetInlineStart: place(mark.value) }
                    }
                  >
                    {mark.label}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </BaseSlider.Root>
  );
}
