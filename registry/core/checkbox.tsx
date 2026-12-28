"use client";

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check, Minus } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<BaseCheckbox.Root.Props, "className"> & { className?: string };

export function Checkbox({ className, indeterminate, ...props }: CheckboxProps) {
  return (
    <BaseCheckbox.Root
      indeterminate={indeterminate}
      className={cn(
        "focus-ring relative grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-sm border-[1.5px] border-mark bg-card text-primary-foreground transition-[background-color] duration-120 after:absolute after:-inset-2 hover:border-muted-foreground",
        "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
        "data-disabled:cursor-not-allowed data-disabled:opacity-45 data-invalid:border-destructive",
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator className="grid">
        {indeterminate ? <Minus weight="bold" className="size-3" /> : <Check weight="bold" className="size-3" />}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}

export type CheckboxFieldProps = CheckboxProps & {
  label: React.ReactNode;
  description?: React.ReactNode;
};

/** A checkbox with its label. The whole row can be clicked. */
export function CheckboxField({ label, description, className, ...props }: CheckboxFieldProps) {
  return (
    <label
      className={cn("flex w-fit cursor-pointer items-start gap-2.5 has-data-disabled:cursor-not-allowed", className)}
    >
      <Checkbox className="mt-0.5" {...props} />
      <span>
        <span className="block">{label}</span>
        {description && <span className="block text-sm text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}
