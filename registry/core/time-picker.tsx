"use client";

import * as React from "react";
import { Clock } from "@phosphor-icons/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  type ComboboxInputProps,
  ComboboxItem,
} from "@/components/elegance/combobox";
import { formatMinutes, formatTime, fromMinutes, parseTime, toMinutes, usesHour12 } from "@/components/elegance/dates";
import { useText } from "@/components/elegance/translation";

export type TimePickerProps = Omit<
  ComboboxInputProps,
  "value" | "defaultValue" | "onValueChange" | "min" | "max" | "step"
> & {
  /** Times are text in 24 hours, such as `09:30`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Minutes between the times in the list. Any other minute can still be typed. */
  step?: number;
  min?: string;
  max?: string;
  /** The time that comes before this one. Only later times are offered, each with its distance. */
  after?: string | null;
  /** Leaves times out of the list and refuses them when typed. */
  unavailable?: (time: string) => boolean;
  /** Writes AM and PM. Follows the locale by default. */
  hour12?: boolean;
  locale?: string;
  /** Shown when the typed text is not a time that can be chosen. `{time}` is an example. */
  hint?: string;
  /** Sends the time with a form as `09:30`. */
  name?: string;
};

/** Reads 9, 930, 9:30 pm or 21:30. Place it in a `Field` with a `FieldLabel`. */
export function TimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  step = 30,
  min = "00:00",
  max = "23:59",
  after,
  unavailable,
  hour12: hour12Prop,
  locale = "en-US",
  hint: ownHint,
  name,
  disabled,
  readOnly,
  ...props
}: TimePickerProps) {
  const hint = useText("Enter a time such as {time}", ownHint);
  const [inner, setInner] = React.useState(defaultValue);
  const [draft, setDraft] = React.useState("");
  const list = React.useRef<HTMLDivElement>(null);
  const value = valueProp === undefined ? inner : valueProp;
  const hour12 = hour12Prop ?? usesHour12(locale);

  const allowed = (time: string) =>
    toMinutes(time) >= toMinutes(min) &&
    toMinutes(time) <= toMinutes(max) &&
    (!after || toMinutes(time) > toMinutes(after)) &&
    !unavailable?.(time);
  const itemOf = (time: string) => ({ value: time, label: formatTime(time, locale, hour12) });
  // A new object would make the combobox write the chosen time over what is being typed.
  const chosen = React.useMemo(
    () => (value ? { value, label: formatTime(value, locale, hour12) } : null),
    [value, locale, hour12],
  );

  const start = toMinutes(min);
  const times = Array.from({ length: Math.floor((toMinutes(max) - start) / step) + 1 }, (_, index) =>
    fromMinutes(start + index * step),
  ).filter(allowed);

  const example = itemOf(allowed("09:00") ? "09:00" : (times[0] ?? "09:00")).label;

  const plain = (text: string) => text.toLocaleLowerCase(locale).replace(/[\s:.]/g, "");
  const parsed = draft ? parseTime(draft, locale) : null;
  const matches = draft
    ? times.filter((time) =>
        [formatTime(time, locale, hour12), time, String(Number(time.replace(":", "")))].some((form) =>
          plain(form).startsWith(plain(draft)),
        ),
      )
    : times;
  const items = (parsed && allowed(parsed) && !matches.includes(parsed) ? [parsed, ...matches] : matches).map(itemOf);

  const change = (next: string | null) => {
    setInner(next);
    setDraft("");
    if (next !== value) onValueChange?.(next);
  };

  return (
    <>
      <Combobox
        items={items}
        filter={null}
        value={chosen}
        isItemEqualToValue={(a, b) => a.value === b.value}
        disabled={disabled}
        readOnly={readOnly}
        onInputValueChange={(text, details) => setDraft(details.reason === "input-change" ? text.trim() : "")}
        onValueChange={(next) => change(next?.value ?? null)}
        onOpenChange={(open, details) => {
          // Leaving the field takes the first match, so nobody has to pick from the list.
          if (!open && draft && items[0] && (details.reason === "focus-out" || details.reason === "outside-press"))
            change(parsed && allowed(parsed) ? parsed : items[0].value);
          // Without a time the list starts at the beginning of the working day.
          if (open && !value)
            requestAnimationFrame(() =>
              list.current?.querySelector("[data-time='09:00']")?.scrollIntoView({ block: "start" }),
            );
        }}
      >
        <ComboboxInput icon={<Clock />} placeholder={example} autoComplete="off" {...props} />
        <ComboboxContent ref={list} empty={hint.replace("{time}", example)}>
          {(item: ReturnType<typeof itemOf>) => (
            <ComboboxItem
              key={item.value}
              value={item}
              data-time={item.value}
              className="tabular-nums"
              detail={after ? formatMinutes(toMinutes(item.value) - toMinutes(after), locale) : undefined}
            >
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
      {name && <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />}
    </>
  );
}
