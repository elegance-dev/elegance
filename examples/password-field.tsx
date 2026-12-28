import { Field, FieldLabel } from "@/components/elegance/field";
import { PasswordField, passwordRules } from "@/components/elegance/password-field";

export default function PasswordFieldDemo() {
  return (
    <Field className="w-full max-w-90">
      <FieldLabel>Password</FieldLabel>
      <PasswordField defaultValue="harbor-lights-41" />
    </Field>
  );
}

export function ChooseOne() {
  return (
    <Field className="w-full max-w-90">
      <FieldLabel>New password</FieldLabel>
      <PasswordField autoComplete="new-password" rules={passwordRules} defaultValue="Rowing4" />
    </Field>
  );
}
