import * as React from "react";
import { DatePicker } from "@/components/elegance/date-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";

const today = new Date(2027, 0, 13);

export default function DatePickerDemo() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Pick-up day</FieldLabel>
      <DatePicker
        defaultValue={new Date(2027, 0, 16)}
        today={today}
        min={new Date(2027, 0, 16)}
        max={new Date(2027, 2, 31)}
        unavailable={(day) => day.getDay() === 0 && "The bakery is closed on Sundays"}
      />
      <FieldDescription>Whole cakes need three days</FieldDescription>
    </Field>
  );
}

export function FullWidth() {
  const [due, setDue] = React.useState<Date | null>(null);
  return (
    <Field className="w-full max-w-96">
      <FieldLabel optional>Send the reminder on</FieldLabel>
      <DatePicker
        value={due}
        onValueChange={setDue}
        today={today}
        min={today}
        placeholder="For example, Jan 20"
        format={{ weekday: "long", day: "numeric", month: "long", year: "numeric" }}
      />
    </Field>
  );
}
