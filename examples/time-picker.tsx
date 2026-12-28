import * as React from "react";
import { Field, FieldDescription, FieldLabel, FieldRow } from "@/components/elegance/field";
import { TimePicker } from "@/components/elegance/time-picker";

export default function TimePickerDemo() {
  return (
    <Field className="w-full max-w-48">
      <FieldLabel>Opening time</FieldLabel>
      <TimePicker defaultValue="09:30" />
      <FieldDescription>Type any minute, or pick one</FieldDescription>
    </Field>
  );
}

export function StartAndEnd() {
  const [start, setStart] = React.useState<string | null>("14:00");
  const [end, setEnd] = React.useState<string | null>("15:30");
  return (
    <FieldRow className="w-full max-w-100">
      <Field>
        <FieldLabel>Rehearsal starts</FieldLabel>
        <TimePicker
          step={15}
          value={start}
          onValueChange={(next) => {
            setStart(next);
            if (next && end && next >= end) setEnd(null);
          }}
        />
      </Field>
      <Field>
        <FieldLabel>Ends</FieldLabel>
        <TimePicker step={15} after={start} value={end} onValueChange={setEnd} />
      </Field>
    </FieldRow>
  );
}

export function TwentyFourHours() {
  return (
    <Field className="w-full max-w-48">
      <FieldLabel>Departure</FieldLabel>
      <TimePicker hour12={false} step={20} min="05:20" max="23:40" defaultValue="18:40" />
    </Field>
  );
}
