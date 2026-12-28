"use client";

import * as React from "react";
import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import { useText } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type OTPFieldProps = Omit<BaseOTPField.Root.Props, "className" | "length" | "children"> & {
  className?: string;
  length?: number;
  /** Boxes per frame. Pass 3 to split a six-digit code in two halves. */
  groupSize?: number;
  /** Names the boxes after the first one for screen readers. */
  boxLabel?: string;
};

/** Place it in a `Field` with a `FieldLabel`, which names the first box and shows errors. */
export function OTPField({
  length = 6,
  groupSize = length,
  boxLabel: ownBoxLabel,
  className,
  ...props
}: OTPFieldProps) {
  const boxLabel = useText("Character {place} of {count}", ownBoxLabel);
  const groups = Array.from({ length: Math.ceil(length / groupSize) }, (_, group) =>
    Array.from({ length: Math.min(groupSize, length - group * groupSize) }, (_, box) => group * groupSize + box),
  );
  return (
    <BaseOTPField.Root
      length={length}
      className={cn("group/otp flex w-full gap-2.5 data-disabled:opacity-45", className)}
      style={{ maxWidth: `calc(${length * 3}rem + ${(groups.length - 1) * 0.625}rem)` }}
      {...props}
    >
      {groups.map((boxes, group) => (
        <div
          key={group}
          style={{ flexGrow: boxes.length }}
          className="flex h-12 min-w-0 basis-0 rounded-lg border border-input bg-card group-data-invalid/otp:border-destructive hover:border-muted-foreground group-data-invalid/otp:hover:border-destructive"
        >
          {boxes.map((index) => (
            <div
              key={index}
              className={cn(
                "relative min-w-0 flex-1 border-divider not-first:border-s has-[input:focus]:z-1",
                "after:pointer-events-none after:absolute after:-inset-(--dot) after:border-ring first:after:rounded-s-lg last:after:rounded-e-lg has-[input:focus]:after:border-2",
              )}
            >
              <BaseOTPField.Input
                aria-label={index === 0 ? undefined : fill(boxLabel, { place: index + 1, count: length })}
                className="size-full bg-transparent text-center text-lg font-medium tabular-nums outline-none selection:bg-transparent selection:text-foreground disabled:cursor-not-allowed"
              />
            </div>
          ))}
        </div>
      ))}
    </BaseOTPField.Root>
  );
}
