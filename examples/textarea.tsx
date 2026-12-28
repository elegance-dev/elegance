import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";
import { Textarea } from "@/components/elegance/textarea";

export default function TextareaDemo() {
  return (
    <Field className="w-full max-w-100">
      <FieldLabel>Note for the driver</FieldLabel>
      <Textarea defaultValue="The side gate is open until six. Please ring the lower bell." />
      <FieldDescription>Printed on the delivery slip.</FieldDescription>
    </Field>
  );
}
