"use client";

import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import {
  dateFormat,
  dayNumber,
  dayPeriods,
  daysInMonth,
  formatDate,
  fromMinutes,
  latinDigits,
  makeDay,
  parseDay,
  toIsoDay,
  usesHour12,
  useNow,
} from "@/components/elegance/dates";
import { InputGroup } from "@/components/elegance/input-group";
import { FieldProblem, useGroupLabel } from "@/components/elegance/panel-field";
import { useTexts } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type Part = "year" | "month" | "day" | "hour" | "minute" | "dayPeriod";
/** What stands in each part. An empty text is a part that has not been filled in. */
type Parts = Record<Part, string>;

const words = {
  year: "yyyy",
  month: "mm",
  day: "dd",
  hour: "hh",
  minute: "mm",
  empty: "Empty",
  shortMonth: "{month} has {count} days",
  tooEarly: "The earliest date is {date}",
  tooLate: "The latest date is {date}",
};

const empty: Parts = { year: "", month: "", day: "", hour: "", minute: "", dayPeriod: "" };
const two = (value: number) => String(value).padStart(2, "0");

/** Draws the parts in order. Hours and minutes run from left to right in every script. */
function keepTime(
  layout: Intl.DateTimeFormatPart[],
  draw: (entry: Intl.DateTimeFormatPart, index: number) => React.ReactNode,
) {
  const pieces = layout.map(draw);
  const from = layout.findIndex((entry) => entry.type === "hour");
  const to = layout.findIndex((entry) => entry.type === "minute") + 1;
  if (from < 0) return pieces;
  return [
    ...pieces.slice(0, from),
    <span key="time" dir="ltr" className="flex shrink-0 items-center">
      {pieces.slice(from, to)}
    </span>,
    ...pieces.slice(to),
  ];
}

export type DateFieldProps = Omit<React.ComponentProps<"div">, "defaultValue" | "id"> & {
  value?: Date | null;
  defaultValue?: Date | null;
  /** Null until every part is filled in. */
  onValueChange?: (value: Date | null) => void;
  /** Adds hours and minutes. */
  time?: boolean;
  min?: Date;
  max?: Date;
  /** Writes AM and PM. Follows the locale by default. */
  hour12?: boolean;
  /** Where the arrow keys start in an empty part. The current time by default. */
  now?: Date;
  locale?: string;
  /** The id of the first part, for a label. */
  id?: string;
  /** Sends the date with a form as `2027-01-15` or `2027-01-15T09:30`. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** What empty parts show, and the messages. */
  labels?: Partial<typeof words>;
};

/** A date typed part by part in the order of the locale. Place it in a `Field` with a `FieldLabel`. */
export function DateField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  time = false,
  min,
  max,
  hour12: hour12Prop,
  now: nowProp,
  locale = "en-US",
  id,
  name,
  required,
  disabled,
  readOnly,
  labels,
  className,
  ...props
}: DateFieldProps) {
  const text = useTexts(words, labels);
  const problemId = React.useId();
  const group = React.useRef<HTMLDivElement>(null);
  const now = useNow(nowProp);
  const hour12 = hour12Prop ?? usesHour12(locale);
  const periods = dayPeriods(locale);

  const partsOf = (date: Date | null): Parts =>
    date
      ? {
          year: String(date.getFullYear()).padStart(4, "0"),
          month: two(date.getMonth() + 1),
          day: two(date.getDate()),
          hour: two(hour12 ? date.getHours() % 12 || 12 : date.getHours()),
          minute: two(date.getMinutes()),
          dayPeriod: periods[date.getHours() < 12 ? 0 : 1],
        }
      : empty;
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp === undefined ? inner : valueProp;
  const [parts, setParts] = React.useState(() => partsOf(value));
  const [problem, setProblem] = React.useState<string>();
  const [seen, setSeen] = React.useState(value?.getTime());
  if (seen !== value?.getTime()) {
    setSeen(value?.getTime());
    if (value) setParts(partsOf(value));
    else if (seen !== undefined && dateOf(parts)?.getTime() === seen) setParts(empty);
  }

  const layout = dateFormat(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(time && { hour: "2-digit", minute: "2-digit", hourCycle: hour12 ? "h12" : "h23" }),
  }).formatToParts(new Date(2027, 0, 15, 9, 30));
  const order = layout.map((part) => part.type).filter((type): type is Part => type in empty);
  const names = new Intl.DisplayNames(locale, { type: "dateTimeField" });
  const limits: Record<Part, [number, number]> = {
    year: [min?.getFullYear() ?? 1, max?.getFullYear() ?? 9999],
    month: [1, 12],
    day: [1, 31],
    hour: hour12 ? [1, 12] : [0, 23],
    minute: [0, 59],
    dayPeriod: [0, 1],
  };

  function dateOf(from: Parts): Date | null {
    if (order.some((part) => from[part] === "") || from.year.length < 4) return null;
    const [year, month, day] = [Number(from.year), Number(from.month) - 1, Number(from.day)];
    if (year < 1 || month < 0 || day < 1 || day > daysInMonth(year, month)) return null;
    const date = makeDay(year, month, day);
    if (time) {
      const hour = hour12 ? (Number(from.hour) % 12) + (from.dayPeriod === periods[1] ? 12 : 0) : Number(from.hour);
      date.setHours(hour, Number(from.minute));
    }
    return date;
  }
  const inRange = (date: Date) =>
    time
      ? (!min || date >= min) && (!max || date <= max)
      : (!min || dayNumber(date) >= dayNumber(min)) && (!max || dayNumber(date) <= dayNumber(max));

  const change = (next: Parts) => {
    setParts(next);
    setProblem(undefined);
    const date = dateOf(next);
    const accepted = date && inRange(date) ? date : null;
    if (accepted?.getTime() === value?.getTime()) return;
    setSeen(accepted?.getTime());
    setInner(accepted);
    onValueChange?.(accepted);
  };

  /** Runs once focus leaves the whole field. */
  const check = () => {
    const filled = Object.fromEntries(
      Object.entries(parts).map(([part, content]) => {
        if (!content || part === "dayPeriod") return [part, content];
        if (part !== "year") return [part, content.padStart(2, "0")];
        const thisYear = (now ?? new Date()).getFullYear();
        const short = Number(content) + Math.floor(thisYear / 100) * 100;
        return [
          part,
          content.length > 2 ? content.padStart(4, "0") : String(short > thisYear + 20 ? short - 100 : short),
        ];
      }),
    ) as Parts;
    change(filled);
    const write = (date: Date) =>
      formatDate(date, locale, time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" });
    const [year, month, day] = [Number(filled.year), Number(filled.month) - 1, Number(filled.day)];
    const date = dateOf(filled);
    if (filled.year && filled.month && day > daysInMonth(year, month))
      setProblem(
        text.shortMonth
          .replace("{month}", formatDate(makeDay(year, month, 1), locale, { month: "long", year: "numeric" }))
          .replace("{count}", String(daysInMonth(year, month))),
      );
    else if (date && !inRange(date))
      setProblem(
        min && date < min
          ? text.tooEarly.replace("{date}", write(min))
          : max && text.tooLate.replace("{date}", write(max)),
      );
  };

  const inputs = () => [...(group.current?.querySelectorAll<HTMLInputElement>("input[data-part]") ?? [])];
  const move = (part: Part, by: number) => {
    const next = inputs()[order.indexOf(part) + by];
    next?.focus();
    next?.select();
  };

  const type = (part: Part, raw: string) => {
    const [lowest, highest] = limits[part];
    let digits = latinDigits(raw, locale)
      .replace(/\D/g, "")
      .slice(part === "year" ? -4 : -2);
    if (part === "year") change({ ...parts, year: digits });
    else {
      if (Number(digits) > highest || (digits.length === 2 && Number(digits) < lowest)) digits = digits.slice(-1);
      // No second digit fits after this one.
      if (Number(digits) * 10 > highest) digits = two(Number(digits));
      change({ ...parts, [part]: digits });
    }
    if (digits.length === (part === "year" ? 4 : 2)) move(part, 1);
  };
  const step = (part: Part, by: number) => {
    if (part === "dayPeriod")
      return change({ ...parts, dayPeriod: parts.dayPeriod === periods[0] ? periods[1] : periods[0] });
    const [lowest, highest] = limits[part];
    const start = parts[part] === "" ? Number(partsOf(now ?? new Date())[part]) - by : Number(parts[part]);
    const next = start + by > highest ? lowest : start + by < lowest ? highest : start + by;
    change({ ...parts, [part]: part === "year" ? String(next).padStart(4, "0") : two(next) });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, part: Part) => {
    if (readOnly) return;
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    if (event.key === "ArrowUp") step(part, 1);
    else if (event.key === "ArrowDown") step(part, -1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") move(part, event.key === forward ? 1 : -1);
    else if (event.key === "Backspace" && (parts[part] === "" || part === "dayPeriod")) {
      if (parts[part]) change({ ...parts, [part]: "" });
      else move(part, -1);
    } else if (/^[/.,:\- ]$/.test(event.key)) {
      if (parts[part]) move(part, 1);
    } else if (part === "dayPeriod" && /^[a-z]$/i.test(event.key)) {
      const found = periods.find((name) => name.toLowerCase().startsWith(event.key.toLowerCase()));
      if (found) change({ ...parts, dayPeriod: found });
    } else return;
    event.preventDefault();
  };

  useGroupLabel(group);
  React.useEffect(() => inputs()[0]?.setCustomValidity(problem ?? ""));

  const iso = value
    ? toIsoDay(value) + (time ? `T${fromMinutes(value.getHours() * 60 + value.getMinutes())}` : "")
    : "";

  return (
    <div className={cn("w-full min-w-0", className)} {...props}>
      <InputGroup
        ref={group}
        aria-describedby={problem ? problemId : undefined}
        className="cursor-text items-center px-2.25 tabular-nums"
        onPointerDown={(event) => {
          if (event.target instanceof HTMLInputElement) return;
          event.preventDefault();
          (inputs().find((input) => !input.value) ?? inputs()[0])?.focus();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) check();
        }}
      >
        {keepTime(layout, (entry, index) => {
          const part = entry.type as Part;
          if (!(part in empty))
            return (
              <span key={index} aria-hidden className="whitespace-pre text-muted-foreground">
                {entry.value}
              </span>
            );
          const isPeriod = part === "dayPeriod";
          const [lowest, highest] = limits[part];
          const label = isPeriod ? periods.join(", ") : (names.of(part) ?? part);
          const segment = {
            "data-part": part,
            role: "spinbutton",
            "aria-label": label.charAt(0).toLocaleUpperCase(locale) + label.slice(1),
            "aria-valuemin": isPeriod ? undefined : lowest,
            "aria-valuemax": isPeriod ? undefined : highest,
            "aria-valuenow": parts[part] && !isPeriod ? Number(parts[part]) : undefined,
            "aria-valuetext":
              part === "month" && parts.month
                ? formatDate(makeDay(2027, Number(parts.month) - 1, 1), locale, { month: "long" })
                : parts[part] || text.empty,
            "aria-invalid": problem ? true : undefined,
            inputMode: isPeriod ? ("none" as const) : ("numeric" as const),
            autoComplete: "off",
            placeholder: isPeriod ? periods[0] : text[part],
            disabled,
            readOnly: readOnly || isPeriod,
            value: parts[part],
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => type(part, event.target.value),
            onFocus: (event: React.FocusEvent<HTMLInputElement>) => event.currentTarget.select(),
            onClick: (event: React.MouseEvent<HTMLInputElement>) => {
              if (isPeriod && !readOnly) step(part, 1);
              event.currentTarget.select();
            },
            onPaste: (event: React.ClipboardEvent<HTMLInputElement>) => {
              const pasted = parseDay(event.clipboardData.getData("text"), locale, now);
              if (!pasted || readOnly) return;
              event.preventDefault();
              const { year, month, day } = partsOf(pasted);
              change({ ...parts, year, month, day });
            },
            onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => onKeyDown(event, part),
            className:
              "absolute inset-0 w-full cursor-text rounded-sm bg-transparent text-center outline-none selection:bg-transparent selection:text-foreground placeholder:text-muted-foreground focus:bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] disabled:cursor-not-allowed",
          };
          return (
            <span key={part} className="relative shrink-0">
              {/* Gives the part the width of a full one. */}
              <span aria-hidden className="invisible px-0.5">
                {isPeriod || !parts[part] ? segment.placeholder : "0".repeat(part === "year" ? 4 : 2)}
              </span>
              {/* Only the first part belongs to the field around it, which is where its label leads. */}
              {part === order[0] ? (
                <BaseInput {...segment} id={id} required={required} aria-labelledby="" />
              ) : (
                <input {...segment} />
              )}
            </span>
          );
        })}
      </InputGroup>
      {name && <input type="hidden" name={name} value={iso} disabled={disabled} />}
      {problem && <FieldProblem id={problemId}>{problem}</FieldProblem>}
    </div>
  );
}
