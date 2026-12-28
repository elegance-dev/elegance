import * as React from "react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/elegance/field";
import { OTPField } from "@/components/elegance/otp-field";

export default function OTPFieldDemo() {
  const [code, setCode] = React.useState("48");
  const [result, setResult] = React.useState<"wrong" | "right">();

  return (
    <Card className="w-full max-w-90">
      <CardHeader>
        <CardTitle>Confirm it is you</CardTitle>
        <CardDescription>We sent a code to the phone number ending in 41.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field invalid={result === "wrong"}>
          <FieldLabel>Six-digit code</FieldLabel>
          <OTPField
            value={code}
            onValueChange={(next) => {
              setCode(next);
              setResult(undefined);
            }}
            onValueComplete={(next) => setResult(next === "482913" ? "right" : "wrong")}
          />
          {result === "wrong" ? (
            <FieldError match>That is not the code we sent. Check the message, or ask for a new code.</FieldError>
          ) : (
            <FieldDescription role="status">
              {result === "right" ? "Confirmed. You can close this page." : "To try it, enter 482913."}
            </FieldDescription>
          )}
        </Field>
      </CardContent>
      <ActionBar>
        <ActionBarButton onClick={() => setCode("")}>Send a new code</ActionBarButton>
      </ActionBar>
    </Card>
  );
}

export function InTwoHalves() {
  return (
    <Field>
      <FieldLabel>Backup code</FieldLabel>
      <OTPField
        length={8}
        groupSize={4}
        validationType="alphanumeric"
        normalizeValue={(value) => value.toUpperCase()}
        defaultValue="K7QX2M"
      />
    </Field>
  );
}

export function WithError() {
  return (
    <Field invalid>
      <FieldLabel>Four-digit PIN</FieldLabel>
      <OTPField length={4} mask defaultValue="1234" />
      <FieldError match>Choose digits that do not follow each other.</FieldError>
    </Field>
  );
}
