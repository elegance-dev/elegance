import { CheckboxField } from "@/components/elegance/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel, FieldRow } from "@/components/elegance/field";
import { Form, FormSubmit, FormSummary } from "@/components/elegance/form";
import { Input } from "@/components/elegance/input";
import { NumberField } from "@/components/elegance/number-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/elegance/select";

type Booking = { school: string; email: string; date: string; pupils: number; terms: boolean };

const days = ["January 12", "January 14", "January 19", "January 21"].map((day) => ({ value: day, label: day }));

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

export default function FormDemo() {
  return (
    <Form<Booking>
      className="w-full max-w-110"
      onFormSubmit={async (booking) => {
        await wait(900);
        if (booking.date === "January 12") {
          return { errors: { date: "January 12 is full. The next free day is January 14." } };
        }
      }}
    >
      <h2 className="text-lg font-semibold">Book a museum visit</h2>
      <FormSummary />
      <Field name="school">
        <FieldLabel>School</FieldLabel>
        <Input required defaultValue="Elm Park Primary" />
        <FieldError>Enter the name of your school.</FieldError>
      </Field>
      <Field name="email">
        <FieldLabel>Teacher's email</FieldLabel>
        <Input type="email" required defaultValue="m.okafor@elmpark" pattern=".+@.+\..+" />
        <FieldDescription>We send the tickets here.</FieldDescription>
        <FieldError>Enter an address such as name@school.org.</FieldError>
      </Field>
      <FieldRow className="gap-y-5">
        <Field name="date">
          <FieldLabel>Day</FieldLabel>
          <Select items={days} defaultValue="January 12" required>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {days.map((day) => (
                <SelectItem key={day.value} value={day.value}>
                  {day.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError />
        </Field>
        <Field name="pupils" validate={(value) => (Number(value) > 30 ? "Groups are limited to 30 students." : null)}>
          <FieldLabel>Students</FieldLabel>
          <NumberField defaultValue={34} min={5} max={60} />
          <FieldError />
        </Field>
      </FieldRow>
      <Field name="terms">
        <CheckboxField required label="One adult comes along for every ten students" />
        <FieldError>Check this box so we know the group is supervised.</FieldError>
      </Field>
      <FormSubmit className="w-fit">Book the visit</FormSubmit>
    </Form>
  );
}
