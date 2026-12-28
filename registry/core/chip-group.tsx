"use client";

import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { X } from "@phosphor-icons/react";
import { useText } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

const chip = "h-9 rounded-lg border border-input bg-card text-sm font-medium whitespace-nowrap select-none";

/** Short filters that wrap onto more lines. Pass `multiple` to allow several. */
export function ChipGroup<Value extends string>({ className, ...props }: WithClass<BaseToggleGroup.Props<Value>>) {
  return <BaseToggleGroup className={cn("flex min-w-0 flex-wrap gap-1.5", className)} {...props} />;
}

export type ChipProps<Value extends string> = WithClass<BaseToggle.Props<Value>> & {
  /** How many results the chip leads to. */
  count?: number;
};

export function Chip<Value extends string>({ className, count, children, ...props }: ChipProps<Value>) {
  return (
    <BaseToggle
      className={cn(
        chip,
        "focus-ring inline-flex cursor-pointer items-center gap-1.5 px-2.75 transition-[background-color] duration-140 hover:bg-accent active:bg-accent-press [&>svg]:size-4",
        "data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:hover:bg-primary-hover data-pressed:active:bg-primary-press",
        "data-disabled:cursor-not-allowed data-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined && <span className="font-normal tabular-nums opacity-80">{count}</span>}
    </BaseToggle>
  );
}

export type ChipListProps = Omit<React.ComponentProps<"ul">, "children"> & {
  /** Names the list for screen readers, such as "Active filters". */
  "aria-label": string;
  /** `name` says what the value belongs to, such as "City". */
  items: { value: string; label: string; name?: string }[];
  onRemove: (value: string) => void;
  /** Adds a button after the chips that removes all of them. */
  onClear?: () => void;
  clearLabel?: string;
  /** Names the button of each chip for screen readers. */
  removeLabel?: string;
};

/** Chips that can only be removed, such as the filters in use. */
export function ChipList({
  items,
  onRemove,
  onClear,
  clearLabel: ownClearLabel,
  removeLabel: ownRemoveLabel,
  className,
  ...props
}: ChipListProps) {
  const clearLabel = useText("Clear all", ownClearLabel);
  const removeLabel = useText("Remove {name}", ownRemoveLabel);
  const list = React.useRef<HTMLUListElement>(null);

  // Focus moves to the chip that takes the place of the removed one.
  const remove = (index: number) => {
    onRemove(items[index].value);
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll("button");
      buttons?.[Math.min(index, buttons.length - 1)]?.focus();
    });
  };

  if (items.length === 0) return null;
  return (
    <ul ref={list} className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)} {...props}>
      {items.map((item, index) => (
        <li key={item.value} className={cn(chip, "inline-flex max-w-full items-stretch")}>
          <span className="flex min-w-0 items-center gap-1 ps-2.75">
            {item.name && <span className="font-normal text-muted-foreground">{item.name}</span>}
            <span className="truncate">{item.label}</span>
          </span>
          <button
            type="button"
            aria-label={fill(removeLabel, { name: [item.name, item.label].filter(Boolean).join(" ") })}
            onClick={() => remove(index)}
            className="grid w-8 shrink-0 cursor-pointer place-items-center rounded-[calc(var(--radius)-2px)] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring"
          >
            <X weight="bold" className="size-3" />
          </button>
        </li>
      ))}
      {onClear && (
        <li>
          <button
            type="button"
            onClick={onClear}
            className="focus-ring h-9 cursor-pointer rounded-lg px-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {clearLabel}
          </button>
        </li>
      )}
    </ul>
  );
}
