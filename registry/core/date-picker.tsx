"use client";

import * as React from "react";
import { Calendar, type CalendarOptions } from "@/components/elegance/calendar";
import { toIsoDay, useToday } from "@/components/elegance/dates";
import { dayWords, PanelField, TypedInput, type TypedInputProps, useTypedDay } from "@/components/elegance/panel-field";
import { useTexts } from "@/components/elegance/translation";

const words = { open: "Choose a date", ...dayWords };

export type DatePickerProps = Omit<CalendarOptions, "labels"> &
  Omit<TypedInputProps, "value" | "problem" | "onType" | "onFinish" | "second" | "fit" | "min" | "max"> & {
    value?: Date | null;
    defaultValue?: Date | null;
    /** Runs when a day is picked or a typed date has been read. Null when the field is empty or cannot be read. */
    onValueChange?: (value: Date | null) => void;
    /** How the date is written, as options of `Intl.DateTimeFormat`. */
    format?: Intl.DateTimeFormatOptions;
    /** Sends the date with a form as `2027-01-15`. */
    name?: string;
    labels?: Partial<typeof words> & CalendarOptions["labels"];
  };

/** Place it in a `Field` with a `FieldLabel`, or pair it with a label through `id`. */
export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  unavailable,
  details,
  weekStart,
  today: todayProp,
  locale = "en-US",
  format = { dateStyle: "medium" },
  labels,
  name,
  disabled,
  readOnly,
  className,
  ...props
}: DatePickerProps) {
  const text = useTexts(words, labels);
  const today = useToday(todayProp);
  const [inner, setInner] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const value = valueProp === undefined ? inner : valueProp;

  const change = (next: Date | null) => {
    setInner(next);
    if ((next && toIsoDay(next)) !== (value && toIsoDay(value))) onValueChange?.(next);
  };
  const typed = useTypedDay({ value, onRead: change, min, max, unavailable, today, locale, format, words: text });

  return (
    <PanelField
      label={text.open}
      panelWidth={306}
      open={open}
      onOpenChange={setOpen}
      problem={typed.problem}
      problemId={typed.problemId}
      disabled={disabled}
      readOnly={readOnly}
      className={className}
      inputs={
        <>
          <TypedInput disabled={disabled} readOnly={readOnly} {...typed.input} {...props} />
          {name && <input type="hidden" name={name} value={value ? toIsoDay(value) : ""} disabled={disabled} />}
        </>
      }
    >
      <div className="p-3">
        <Calendar
          className="mx-auto w-full max-w-90 min-w-70"
          {...{ min, max, unavailable, details, weekStart, today, locale, labels }}
          value={typed.reading() ?? value}
          onValueChange={(day) => {
            typed.reset();
            change(day);
            setOpen(false);
          }}
        />
      </div>
    </PanelField>
  );
}
