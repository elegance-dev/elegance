"use client";

import * as React from "react";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

export function RadioGroup<Value>({ className, ...props }: WithClass<BaseRadioGroup.Props<Value>>) {
  return <BaseRadioGroup className={cn("grid gap-2.5", className)} {...props} />;
}

const mark =
  "relative size-4.5 shrink-0 rounded-full border-[1.5px] border-mark bg-card transition-[border-width] duration-120 hover:border-muted-foreground data-checked:border-[5.5px] data-checked:border-ring data-disabled:opacity-45";

export function Radio<Value>({ className, ...props }: WithClass<BaseRadio.Root.Props<Value>>) {
  return (
    <BaseRadio.Root
      className={cn(
        "focus-ring cursor-pointer after:absolute after:-inset-3 data-disabled:cursor-not-allowed",
        mark,
        className,
      )}
      {...props}
    />
  );
}

export type RadioOptionProps<Value> = WithClass<BaseRadio.Root.Props<Value>> & {
  label: React.ReactNode;
  description?: React.ReactNode;
};

/** A radio with its label. The whole row can be clicked. */
export function RadioOption<Value>({ label, description, className, ...props }: RadioOptionProps<Value>) {
  const id = React.useId();
  return (
    <label
      className={cn("flex w-fit cursor-pointer items-start gap-2.5 has-data-disabled:cursor-not-allowed", className)}
    >
      <Radio
        // In a field with several options, each one keeps its own name.
        aria-labelledby={`${id}label`}
        aria-describedby={description ? `${id}description` : undefined}
        className="mt-0.5"
        {...props}
      />
      <span>
        <span id={`${id}label`} className="block">
          {label}
        </span>
        {description && (
          <span id={`${id}description`} className="block text-sm text-muted-foreground">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
