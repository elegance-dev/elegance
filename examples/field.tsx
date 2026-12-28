import { Field, FieldDescription, FieldError, FieldLabel, FieldRow } from "@/components/elegance/field";
import { Input } from "@/components/elegance/input";
import { Textarea } from "@/components/elegance/textarea";

export default function FieldDemo() {
  return (
    <div className="grid w-full max-w-96 gap-5">
      <Field>
        <FieldLabel>Company</FieldLabel>
        <Input placeholder="Northwind Supply" />
        <FieldDescription>Shown on invoices.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" defaultValue="lena@northwind" />
        <FieldError match>Add the part after the dot, such as .com.</FieldError>
      </Field>
      <Field>
        <FieldLabel optional>Note</FieldLabel>
        <Textarea placeholder="Anything we should know?" />
      </Field>
    </div>
  );
}

export function SideBySide() {
  return (
    <FieldRow className="w-full max-w-96">
      <Field>
        <FieldLabel>First name</FieldLabel>
        <Input autoComplete="given-name" />
      </Field>
      <Field>
        <FieldLabel>Last name</FieldLabel>
        <Input autoComplete="family-name" />
      </Field>
    </FieldRow>
  );
}
