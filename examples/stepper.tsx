import { useState } from "react";
import { Button } from "@/components/elegance/button";
import { Field, FieldLabel, FieldRow } from "@/components/elegance/field";
import { Input } from "@/components/elegance/input";
import { Stepper } from "@/components/elegance/stepper";

const visit = [
  { value: "treatment", title: "Treatment", description: "Dental checkup" },
  { value: "time", title: "Time", description: "Thu, January 14, 10:30 AM" },
  { value: "details", title: "Your details", description: "Name and insurance" },
  { value: "confirm", title: "Confirm", description: "Check and book" },
];

export default function StepperDemo() {
  const [step, setStep] = useState("details");
  const index = visit.findIndex((entry) => entry.value === step);
  return (
    <div className="grid w-full gap-4">
      <Stepper aria-label="Book a visit" steps={visit} value={step} onValueChange={setStep} />
      <div className="flex justify-between">
        <Button variant="secondary" disabled={index === 0} onClick={() => setStep(visit[index - 1].value)}>
          Back
        </Button>
        <Button disabled={index === visit.length - 1} onClick={() => setStep(visit[index + 1].value)}>
          Continue
        </Button>
      </div>
    </div>
  );
}

export function Vertical() {
  const [step, setStep] = useState("address");
  return (
    <Stepper
      aria-label="Open an account"
      orientation="vertical"
      className="max-w-120"
      value={step}
      onValueChange={setStep}
      steps={[
        { value: "identity", title: "Who you are", description: "Amara Nwosu, passport checked" },
        {
          value: "address",
          title: "Where you live",
          content: (
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setStep("deposit");
              }}
            >
              <Field>
                <FieldLabel>Street address</FieldLabel>
                <Input autoComplete="street-address" defaultValue="14 Harbor Street" />
              </Field>
              <FieldRow>
                <Field>
                  <FieldLabel>ZIP code</FieldLabel>
                  <Input autoComplete="postal-code" />
                </Field>
                <Field>
                  <FieldLabel>City</FieldLabel>
                  <Input autoComplete="address-level2" />
                </Field>
              </FieldRow>
              <Button type="submit" className="justify-self-start">
                Continue
              </Button>
            </form>
          ),
        },
        { value: "deposit", title: "First deposit", description: "At least $50" },
        { value: "card", title: "Your card", description: "Arrives in 5 days" },
      ]}
    />
  );
}

export function WithError() {
  return (
    <Stepper
      aria-label="Import members"
      value="check"
      steps={[
        { value: "file", title: "File", description: "members-2027.csv" },
        { value: "columns", title: "Columns", status: "error", description: "Email is not matched" },
        { value: "check", title: "Check", description: "412 rows" },
      ]}
      onValueChange={() => undefined}
    />
  );
}
