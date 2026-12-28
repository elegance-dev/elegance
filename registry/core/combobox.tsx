"use client";

import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CaretDown, Check, Plus, X } from "@phosphor-icons/react";
import { around } from "@/components/elegance/joined";
import { Spinner } from "@/components/elegance/spinner";
import { useText, useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { focusField } from "@/components/elegance/focus-field";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

const labelOf = (item: unknown) =>
  typeof item === "object" && item !== null && "label" in item ? String(item.label) : String(item);

const isGroup = (entry: unknown): entry is { items: readonly unknown[] } =>
  typeof entry === "object" && entry !== null && "items" in entry && Array.isArray(entry.items);

const ComboboxContext = React.createContext<{
  created?: unknown;
  createText?: string;
  label: (item: unknown) => string;
  field?: React.RefObject<HTMLDivElement | null>;
}>({ label: labelOf });

/** Names a chosen item the same way the list does. */
export const useComboboxLabel = () => React.useContext(ComboboxContext).label;

export type ComboboxProps<Value, Multiple extends boolean | undefined = false, Item = Value> = BaseCombobox.Root.Props<
  Value,
  Multiple,
  Item
> & {
  /** Offers the typed text as a new choice when nothing has that name. Add the result to `items` in `onValueChange`. */
  create?: (text: string) => Value;
  /** What the row for the new choice says. */
  createText?: string;
};

/** `items` are strings, objects with a `label`, or groups of either with their own `items`. */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>({
  create,
  createText: ownCreateText,
  items,
  filter,
  onInputValueChange,
  onValueChange,
  onOpenChange,
  ...props
}: ComboboxProps<Value, Multiple, Item>) {
  const createText = useText("Add {name}", ownCreateText);
  const [typed, setTyped] = React.useState("");
  const field = React.useRef<HTMLDivElement>(null);
  const { contains } = BaseCombobox.useFilter();
  const label = (props.itemToStringLabel ?? labelOf) as (item: unknown) => string;

  const known: readonly unknown[] = Array.isArray(items) ? items : [];
  const taken = known
    .flatMap((entry) => (isGroup(entry) ? entry.items : [entry]))
    .some((item) => label(item).toLowerCase() === typed.toLowerCase());
  const created = create && typed && !taken ? create(typed) : undefined;
  const offered = created === undefined ? items : [...known, known.some(isGroup) ? { items: [created] } : created];

  return (
    <ComboboxContext value={{ created, createText, label, field }}>
      <BaseCombobox.Root<Value, Multiple, Item>
        autoHighlight
        items={offered as typeof items}
        filter={
          created === undefined
            ? filter
            : (item, text, toLabel) => item === (created as unknown) || (filter ?? contains)(item, text, toLabel)
        }
        onInputValueChange={(text, details) => {
          // Escape closes the list or what lies around the field. It never takes back a choice.
          if (details.reason === "escape-key" && !props.multiple) return details.cancel();
          setTyped(details.reason === "input-change" ? text.trim() : "");
          onInputValueChange?.(text, details);
        }}
        onValueChange={(value, details) => {
          if (details.reason === "escape-key") {
            details.cancel();
            details.allowPropagation();
            return;
          }
          setTyped("");
          onValueChange?.(value, details);
        }}
        onOpenChange={(open, details) => {
          onOpenChange?.(open, details);
          // Selects the current name once the press has placed the caret, so that typing replaces it.
          if (open && details.reason !== "input-change")
            requestAnimationFrame(() => field.current?.querySelector("input")?.select());
        }}
        {...props}
      />
    </ComboboxContext>
  );
}

/** While the list is open its panel draws the outline around both, so the field's own border steps aside. */
export const comboboxField = cn(
  "relative flex w-full min-w-0 cursor-text items-stretch rounded-lg border border-input bg-card text-start hover:border-muted-foreground",
  "focus-frame",
  "data-popup-open:border-transparent data-popup-open:bg-popover data-popup-open:data-[popup-side=bottom]:rounded-b-none data-popup-open:data-[popup-side=top]:rounded-t-none",
  "data-disabled:cursor-not-allowed data-disabled:opacity-45 data-invalid:border-destructive",
);

export type ComboboxInputProps = Omit<WithClass<BaseCombobox.Input.Props>, "size"> & {
  size?: "sm" | "md";
  /** An icon before the text. */
  icon?: React.ReactNode;
  /** Adds a button that empties the field. */
  clearable?: boolean;
  /** Replaces the caret with a spinner. */
  loading?: boolean;
  /** Names the button that empties the field. */
  clearLabel?: string;
  /** Names the button that opens the list. */
  caretLabel?: string;
};

export function ComboboxInput({
  className,
  size = "md",
  icon,
  clearable = false,
  loading = false,
  clearLabel,
  caretLabel,
  ...props
}: ComboboxInputProps) {
  const { field } = React.useContext(ComboboxContext);
  return (
    <BaseCombobox.InputGroup
      ref={field}
      onMouseDown={focusField}
      className={cn(comboboxField, size === "sm" ? "h-8 text-sm" : "h-10 text-[0.9375rem]", className)}
    >
      {icon && (
        <span className="pointer-events-none flex shrink-0 items-center ps-2.75 text-muted-foreground [&+input]:ps-2 [&>svg]:size-4">
          {icon}
        </span>
      )}
      <BaseCombobox.Input
        className="w-full min-w-0 flex-1 bg-transparent ps-2.75 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        // A name of its own goes before the label of the field around it.
        {...(props["aria-label"] && { "aria-labelledby": "" })}
        {...props}
      />
      {clearable && <ComboboxClear label={clearLabel} />}
      <ComboboxCaret loading={loading} label={caretLabel} />
    </BaseCombobox.InputGroup>
  );
}

export function ComboboxClear({
  className,
  label: ownLabel,
  ...props
}: WithClass<BaseCombobox.Clear.Props> & { label?: string }) {
  const label = useText("Clear", ownLabel);
  return (
    <BaseCombobox.Clear
      aria-label={label}
      className={cn(
        "grid w-7 shrink-0 cursor-pointer place-items-center text-muted-foreground hover:text-foreground data-disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      <X weight="bold" className="size-3.5" />
    </BaseCombobox.Clear>
  );
}

export function ComboboxCaret({ loading = false, label: ownLabel }: { loading?: boolean; label?: string }) {
  const label = useText("Show choices", ownLabel);
  return (
    <BaseCombobox.Trigger
      aria-label={label}
      aria-labelledby=""
      className="grid w-8.5 shrink-0 cursor-pointer place-items-center text-muted-foreground outline-none data-disabled:cursor-not-allowed"
    >
      {loading ? <Spinner className="size-3.5" /> : <CaretDown weight="bold" className="size-3.5" />}
    </BaseCombobox.Trigger>
  );
}

export type ComboboxContentProps<Item> = Omit<WithClass<BaseCombobox.Popup.Props>, "children"> & {
  /** Rows, or a function that draws one item or one group. */
  children: React.ReactNode | ((item: Item, index: number) => React.ReactNode);
  /** Shown when nothing matches. */
  empty?: React.ReactNode;
};

export function ComboboxContent<Item>({ className, children, empty: ownEmpty, ...props }: ComboboxContentProps<Item>) {
  const empty = useText("Nothing found", ownEmpty);
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner {...around} className="pointer-events-none z-50 outline-none">
        <BaseCombobox.Popup className="panel-around [--collar:0px]" {...props}>
          <div
            className={cn(
              "scroll-thin max-h-[min(20rem,calc(var(--available-height)-var(--anchor-height)))] scroll-py-1 overflow-y-auto overscroll-contain text-[0.9375rem]",
              className,
            )}
          >
            <BaseCombobox.Empty>
              <div className="px-3.25 py-2.75 leading-5.5 text-muted-foreground">{empty}</div>
            </BaseCombobox.Empty>
            <BaseCombobox.List className="p-1 outline-none data-empty:p-0">{children}</BaseCombobox.List>
          </div>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}

export type ComboboxItemProps = WithClass<BaseCombobox.Item.Props> & {
  /** Secondary text at the end of the row. */
  detail?: React.ReactNode;
};

export function ComboboxItem({ className, children, detail, ...props }: ComboboxItemProps) {
  const { created, createText = "{name}" } = React.useContext(ComboboxContext);
  const isNew = created !== undefined && props.value === created;
  const [before, after] = createText.split("{name}");
  return (
    <BaseCombobox.Item className={cn("option", className)} {...props}>
      {isNew && <Plus weight="bold" className="size-3.5" />}
      <span className="flex min-w-0 flex-1 items-center gap-2 truncate">
        {isNew ? (
          <span className="truncate">
            {before}
            <span className="font-semibold">{children}</span>
            {after}
          </span>
        ) : (
          children
        )}
      </span>
      {detail && !isNew && <span className="text-sm text-muted-foreground tabular-nums">{detail}</span>}
      <span aria-hidden className="grid size-4 shrink-0 place-items-center text-link">
        <BaseCombobox.ItemIndicator>
          <Check weight="bold" className="size-4" />
        </BaseCombobox.ItemIndicator>
      </span>
    </BaseCombobox.Item>
  );
}

export type ComboboxGroupProps<Item> = Omit<WithClass<BaseCombobox.Group.Props>, "children"> & {
  /** Left out for the row that adds a new choice. */
  label?: React.ReactNode;
  items: readonly Item[];
  children: (item: Item, index: number) => React.ReactNode;
};

/** One titled group. A line separates it from the group before. */
export function ComboboxGroup<Item>({ className, label, items, children, ...props }: ComboboxGroupProps<Item>) {
  return (
    <BaseCombobox.Group
      items={items}
      className={cn("not-first:mt-1 not-first:border-t not-first:border-divider not-first:pt-1", className)}
      {...props}
    >
      {label && (
        <BaseCombobox.GroupLabel className="px-2.25 pt-2 pb-1 text-sm text-muted-foreground">
          {label}
        </BaseCombobox.GroupLabel>
      )}
      <BaseCombobox.Collection>{children}</BaseCombobox.Collection>
    </BaseCombobox.Group>
  );
}

const words = {
  loading: "Searching",
  failed: "The search failed. Type again to retry.",
  nothing: "Nothing found for {text}",
  start: "Type to search",
};

type Search<Item> = { items: Item[]; text: string; status: "idle" | "loading" | "failed" };

/**
 * Loads choices while the person types. Spread `root` on `Combobox`, and pass `loading` to `ComboboxInput`
 * and `empty` to `ComboboxContent`.
 */
export function useComboboxSearch<Item>(
  search: (text: string, signal: AbortSignal) => Promise<Item[]>,
  { delay = 200, labels }: { delay?: number; labels?: Partial<typeof words> } = {},
) {
  const [{ items, text, status }, setState] = React.useState<Search<Item>>({ items: [], text: "", status: "idle" });
  const request = React.useRef<AbortController>(undefined);
  React.useEffect(() => () => request.current?.abort(), []);

  const onInputValueChange = (value: string, { reason }: { reason: string }) => {
    if (reason === "item-press" || reason === "none") return;
    const next = value.trim();
    request.current?.abort();
    if (!next) return setState({ items: [], text: "", status: "idle" });
    const controller = new AbortController();
    request.current = controller;
    setState((now) => ({ ...now, text: next, status: "loading" }));
    setTimeout(async () => {
      if (controller.signal.aborted) return;
      const found = await search(next, controller.signal).catch(() => null);
      if (!controller.signal.aborted) setState({ items: found ?? [], text: next, status: found ? "idle" : "failed" });
    }, delay);
  };

  const said = useTexts(words, labels);
  const empty = status === "idle" ? (text ? fill(said.nothing, { text }) : said.start) : said[status];
  // Results of the earlier text are narrowed on the spot until the new ones arrive.
  return {
    root: { items, filter: status === "loading" ? undefined : null, onInputValueChange },
    loading: status === "loading",
    empty,
  };
}
