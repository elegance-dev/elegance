"use client";

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

export type SwitchProps = Omit<BaseSwitch.Root.Props, "className"> & { className?: string };

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        "focus-ring relative h-5.5 w-9.5 shrink-0 cursor-pointer rounded-full bg-mark p-0.5 transition-[background-color] duration-160 data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="block size-4.5 rounded-full bg-card transition-[translate] duration-160 ease-out data-checked:translate-x-4 data-checked:bg-primary-foreground motion-reduce:transition-none dark:not-data-checked:bg-foreground rtl:data-checked:-translate-x-4" />
    </BaseSwitch.Root>
  );
}

export type SwitchFieldProps = SwitchProps & {
  label: React.ReactNode;
  description?: React.ReactNode;
};

/** A setting row with its switch at the end. The whole row can be clicked. */
export function SwitchField({ label, description, className, ...props }: SwitchFieldProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-between gap-4 has-data-disabled:cursor-not-allowed",
        className,
      )}
    >
      <span>
        <span className="block font-semibold">{label}</span>
        {description && <span className="block text-sm text-muted-foreground">{description}</span>}
      </span>
      <Switch {...props} />
    </label>
  );
}
