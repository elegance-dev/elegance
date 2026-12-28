"use client";

import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { X } from "@phosphor-icons/react";
import {
  Combobox,
  ComboboxCaret,
  ComboboxClear,
  ComboboxContent,
  ComboboxGroup,
  ComboboxItem,
  comboboxField,
  useComboboxLabel,
  type ComboboxProps,
} from "@/components/elegance/combobox";
import { Tooltip } from "@/components/elegance/tooltip";
import { useTexts } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { focusField } from "@/components/elegance/focus-field";
import { cn } from "@/lib/utils";

export { ComboboxContent as MultiSelectContent, ComboboxGroup as MultiSelectGroup, ComboboxItem as MultiSelectItem };

export type MultiSelectProps<Value, Item = Value> = Omit<ComboboxProps<Value, true, Item>, "multiple">;

/** The list stays open while choosing. Enter also empties the text, so the next name can be typed right away. */
export function MultiSelect<Value, Item = Value>({
  inputValue,
  onInputValueChange,
  onOpenChange,
  onValueChange,
  ...props
}: MultiSelectProps<Value, Item>) {
  const [text, setText] = React.useState("");
  return (
    <Combobox<Value, true, Item>
      multiple
      inputValue={inputValue ?? text}
      onInputValueChange={(next, details) => {
        setText(next);
        onInputValueChange?.(next, details);
      }}
      onOpenChange={(open, details) => {
        if (!open && details.reason === "item-press") details.cancel();
        onOpenChange?.(open, details);
      }}
      onValueChange={(value, details) => {
        if (details.reason === "item-press" && "key" in details.event) setText("");
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
}

export type MultiSelectInputProps = Omit<BaseCombobox.Input.Props, "className"> & {
  className?: string;
  /** Adds a button that removes every choice. */
  clearable?: boolean;
  /** Replaces the caret with a spinner. */
  loading?: boolean;
  /** Replaces the texts. */
  labels?: Partial<typeof words>;
};

const words = {
  clear: "Remove all",
  open: "Show choices",
  chosen: "Chosen",
  /** Read by screen readers in the text field. */
  summary: "{count} selected: {names}",
  /** Shown when no name fits. */
  count: "{count} selected",
  remove: "Remove {name}",
  removeHint: "Press Backspace to remove",
};

/** One line of tokens. Those that do not fit are counted at the end, and their names are in the tooltip. */
export function MultiSelectInput({
  className,
  clearable = false,
  loading = false,
  labels,
  ...props
}: MultiSelectInputProps) {
  const text = useTexts(words, labels);
  return (
    <BaseCombobox.InputGroup onMouseDown={focusField} className={cn(comboboxField, "h-10 text-[0.9375rem]", className)}>
      <BaseCombobox.Value>
        {(values: unknown[]) => <Tokens values={values} text={text} {...props} />}
      </BaseCombobox.Value>
      {clearable && <ComboboxClear label={text.clear} />}
      <ComboboxCaret loading={loading} label={text.open} />
    </BaseCombobox.InputGroup>
  );
}

const gap = 4;

type TokensProps = Omit<BaseCombobox.Input.Props, "className"> & { values: unknown[]; text: typeof words };

function Tokens({ values, text, placeholder, ...props }: TokensProps) {
  const label = useComboboxLabel();
  const names = values.map(label);
  const ruler = React.useRef<HTMLDivElement>(null);
  const [fitting, setFitting] = React.useState(names.length);

  React.useLayoutEffect(() => {
    const node = ruler.current;
    if (!node) return;
    const measure = () => {
      const [counter, ...tokens] = [...node.children].map((child) => child.getBoundingClientRect().width + gap);
      const total = tokens.reduce((sum, width) => sum + width, 0);
      let room = node.clientWidth;
      if (total > room) room -= counter;
      let count = 0;
      while (count < tokens.length && tokens[count] <= room) room -= tokens[count++];
      setFitting(count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [names.join("\n")]);

  const folded = names.slice(fitting);
  return (
    <BaseCombobox.Chips
      aria-label={names.length > 0 ? text.chosen : undefined}
      className={cn(
        "relative flex min-w-0 flex-1 items-center gap-1 overflow-clip",
        names.length > 0 ? "ps-1.25" : "ps-2.75",
      )}
    >
      {/* The end padding keeps room to type. */}
      <div
        ref={ruler}
        aria-hidden
        inert
        className="invisible absolute inset-y-0 start-1.25 end-16 flex items-center gap-1"
      >
        <span className="shrink-0 px-1 text-sm">+{names.length}</span>
        {names.map((name, index) => (
          <span key={index} className={token}>
            {name}
            <span className="w-6.5" />
          </span>
        ))}
      </div>
      {values.slice(0, fitting).map((value, index) => (
        <BaseCombobox.Chip
          key={names[index]}
          aria-label={names[index]}
          aria-description={text.removeHint}
          className={cn(
            token,
            "border-border bg-muted focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring",
          )}
        >
          {names[index]}
          <BaseCombobox.ChipRemove
            aria-label={fill(text.remove, { name: names[index] })}
            className="grid h-full w-6.5 cursor-pointer place-items-center text-muted-foreground hover:text-foreground"
          >
            <X weight="bold" className="size-3" />
          </BaseCombobox.ChipRemove>
        </BaseCombobox.Chip>
      ))}
      {folded.length > 0 && (
        <Tooltip content={folded.join(", ")}>
          <span className="shrink-0 cursor-default px-1 text-sm text-muted-foreground tabular-nums">
            {fitting > 0 ? `+${folded.length}` : fill(text.count, { count: folded.length })}
          </span>
        </Tooltip>
      )}
      <BaseCombobox.Input
        aria-description={
          names.length > 0 ? fill(text.summary, { count: names.length, names: names.join(", ") }) : undefined
        }
        placeholder={names.length > 0 ? undefined : placeholder}
        className={cn(
          "h-full w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          names.length > 0 && "ps-1",
        )}
        {...props}
      />
    </BaseCombobox.Chips>
  );
}

const token = "flex h-7 shrink-0 items-center rounded-[5px] border border-transparent ps-2 text-sm whitespace-nowrap";
