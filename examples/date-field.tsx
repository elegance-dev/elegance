import { DateField } from "@/components/elegance/date-field";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";

const now = new Date(2027, 0, 13, 9, 0);

export default function DateFieldDemo() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Purchase date</FieldLabel>
      <DateField defaultValue={new Date(2026, 11, 18)} max={now} now={now} />
      <FieldDescription>It is on the receipt, above the total</FieldDescription>
    </Field>
  );
}

export function WithTime() {
  return (
    <Field className="w-full max-w-72">
      <FieldLabel>Take the site offline</FieldLabel>
      <DateField time defaultValue={new Date(2027, 0, 24, 22, 30)} min={now} now={now} />
    </Field>
  );
}

export function OtherOrder() {
  return (
    <Field className="w-full max-w-64" lang="de">
      <FieldLabel>Lieferdatum</FieldLabel>
      <DateField locale="de-DE" now={now} labels={{ day: "TT", month: "MM", year: "JJJJ" }} />
    </Field>
  );
}
