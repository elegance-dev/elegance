"use client";

import * as React from "react";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { CheckboxField } from "@/components/elegance/checkbox";
import { cn } from "@/lib/utils";

export type CheckboxOption = {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  /** Turns the option into a group. Its checkbox then stands for everything below it. */
  options?: CheckboxOption[];
};

export type CheckboxGroupProps = Omit<BaseCheckboxGroup.Props, "className" | "children" | "allValues"> & {
  className?: string;
  options: CheckboxOption[];
  /** Label of a first checkbox that stands for all the others. */
  selectAll?: React.ReactNode;
};

const leaves = (option: CheckboxOption): CheckboxOption[] => option.options?.flatMap(leaves) ?? [option];

/** The value lists the checked options without the groups. Name it with a `FieldLegend` or an `aria-label`. */
export function CheckboxGroup({
  options,
  selectAll,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  className,
  ...props
}: CheckboxGroupProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const change: NonNullable<BaseCheckboxGroup.Props["onValueChange"]> = (next, details) => {
    setInner(next);
    onValueChange?.(next, details);
  };

  const renderOption = (option: CheckboxOption) => {
    if (!option.options) {
      const { value, label, description, disabled } = option;
      return <CheckboxField key={value} value={value} label={label} description={description} disabled={disabled} />;
    }
    const open = leaves(option).filter((leaf) => !leaf.disabled);
    const below = leaves(option).map((leaf) => leaf.value);
    const checked = below.filter((entry) => value.includes(entry)).length;
    return (
      <div key={option.value} className="grid gap-2.5">
        <CheckboxField
          parent
          label={option.label}
          description={option.description}
          disabled={option.disabled || open.length === 0}
          checked={checked === below.length}
          indeterminate={checked > 0 && checked < below.length}
          onCheckedChange={(_, details) => {
            const ids = open.map((leaf) => leaf.value);
            const rest = value.filter((entry) => !ids.includes(entry));
            change(ids.every((id) => value.includes(id)) ? rest : [...rest, ...ids], details);
          }}
        />
        <div className="grid gap-2.5 ps-7">{option.options.map(renderOption)}</div>
      </div>
    );
  };

  return (
    <BaseCheckboxGroup value={value} onValueChange={change} className={cn("grid gap-2.5", className)} {...props}>
      {(selectAll ? [{ value: "", label: selectAll, options }] : options).map(renderOption)}
    </BaseCheckboxGroup>
  );
}
