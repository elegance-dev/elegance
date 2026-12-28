"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { CaretDown, Check } from "@phosphor-icons/react";
import { around, Joint, step } from "@/components/elegance/joined";
import { cn } from "@/lib/utils";

/** Pass `items` so the trigger can show labels before the list has been opened. */
export function Select<Value, Multiple extends boolean | undefined = false>(
  props: BaseSelect.Root.Props<Value, Multiple>,
) {
  return <BaseSelect.Root modal={false} {...props} />;
}

export const SelectGroup = BaseSelect.Group;

export function SelectTrigger({
  className,
  children,
  size = "md",
  ...props
}: Omit<BaseSelect.Trigger.Props, "className"> & { className?: string; size?: "sm" | "md" }) {
  return (
    <BaseSelect.Trigger
      className={cn(
        "focus-edge relative flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-card px-2.75 text-start whitespace-nowrap select-none hover:border-muted-foreground",
        "data-invalid:border-destructive data-popup-open:border-transparent data-popup-open:bg-popover data-popup-open:bg-clip-padding data-popup-open:outline-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-45",
        size === "sm" ? "h-8 text-sm" : "h-10 text-[0.9375rem]",
        className,
      )}
      // A name of its own goes before the label of the field around it.
      {...(props["aria-label"] && { "aria-labelledby": "" })}
      {...props}
    >
      {children}
      <BaseSelect.Icon className="ms-auto text-muted-foreground group-data-popup-open:text-foreground">
        <CaretDown weight="bold" className="size-3.5" />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

/** Add `flex items-center gap-2` when the value has an icon beside its text. */
export function SelectValue({
  className,
  ...props
}: Omit<BaseSelect.Value.Props, "className"> & { className?: string }) {
  return (
    <BaseSelect.Value
      className={cn("block min-w-0 truncate data-placeholder:text-muted-foreground", className)}
      {...props}
    />
  );
}

export type SelectContentProps = Omit<BaseSelect.Popup.Props, "className"> & {
  className?: string;
  /** Makes the list as wide as its options, for a trigger narrower than they are. */
  wide?: boolean;
};

export function SelectContent({ className, children, wide = false, ...props }: SelectContentProps) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        {...(wide ? step : around)}
        alignItemWithTrigger={false}
        className="pointer-events-none z-50 outline-none"
      >
        <BaseSelect.Popup className={wide ? "panel-step" : "panel-around"} {...props}>
          {wide && <BaseSelect.Arrow render={(line, { open }) => <Joint {...line} open={open} />} />}
          <BaseSelect.List
            className={cn(
              "scroll-thin max-h-[min(20rem,calc(var(--available-height)-var(--anchor-height)))] scroll-py-1 overflow-y-auto p-1 text-[0.9375rem]",
              wide && "max-w-80 min-w-(--anchor-width)",
              className,
            )}
          >
            {children}
          </BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export type SelectItemProps = Omit<BaseSelect.Item.Props, "className"> & {
  className?: string;
  /** Secondary text at the end of the row. */
  detail?: React.ReactNode;
};

export function SelectItem({ className, children, detail, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item className={cn("option", className)} {...props}>
      <BaseSelect.ItemText className="flex min-w-0 flex-1 items-center gap-2 py-1 leading-snug wrap-anywhere">
        {children}
      </BaseSelect.ItemText>
      {detail && <span className="text-sm text-muted-foreground tabular-nums">{detail}</span>}
      <span aria-hidden className="grid size-4 shrink-0 place-items-center text-link">
        <BaseSelect.ItemIndicator>
          <Check weight="bold" className="size-4" />
        </BaseSelect.ItemIndicator>
      </span>
    </BaseSelect.Item>
  );
}

export function SelectLabel({
  className,
  ...props
}: Omit<BaseSelect.GroupLabel.Props, "className"> & { className?: string }) {
  return (
    <BaseSelect.GroupLabel className={cn("px-2.25 pt-2 pb-1 text-sm text-muted-foreground", className)} {...props} />
  );
}

export function SelectSeparator({
  className,
  ...props
}: Omit<BaseSelect.Separator.Props, "className"> & { className?: string }) {
  return <BaseSelect.Separator className={cn("-mx-1 my-1 h-(--dot) bg-divider", className)} {...props} />;
}
