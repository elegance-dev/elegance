import * as React from "react";
import { Field, FieldDescription, FieldLabel, FieldRow } from "@/components/elegance/field";
import { NumberField, NumberFieldControl, NumberFieldLabel } from "@/components/elegance/number-field";

export default function NumberFieldDemo() {
  return (
    <FieldRow className="w-full max-w-90">
      <Field>
        <FieldLabel>Adults</FieldLabel>
        <NumberField defaultValue={2} min={1} max={4} />
        <FieldDescription>Up to 4 in a room.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Children</FieldLabel>
        <NumberField defaultValue={0} min={0} max={3} />
        <FieldDescription>Under 12 stay free.</FieldDescription>
      </Field>
    </FieldRow>
  );
}

export function DragTheLabel() {
  return (
    <FieldRow className="w-full max-w-120">
      <NumberField
        layout="end"
        defaultValue={1200}
        min={0}
        step={50}
        largeStep={500}
        format={{ style: "unit", unit: "gram", unitDisplay: "short" }}
      >
        <NumberFieldLabel>Flour</NumberFieldLabel>
        <NumberFieldControl />
      </NumberField>
      <NumberField layout="end" defaultValue={0.68} min={0} max={1} step={0.01} format={{ style: "percent" }}>
        <NumberFieldLabel>Hydration</NumberFieldLabel>
        <NumberFieldControl />
      </NumberField>
      <NumberField layout="end" defaultValue={6.5} min={0} step={0.5} format={{ style: "currency", currency: "EUR" }}>
        <NumberFieldLabel>Price of a loaf</NumberFieldLabel>
        <NumberFieldControl />
      </NumberField>
    </FieldRow>
  );
}

const price = 18;

export function InsideAnOrder() {
  const [count, setCount] = React.useState<number | null>(3);
  return (
    <div className="flex w-full max-w-100 items-center gap-4 rounded-xl border border-border bg-card px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">Seed potatoes, 5 kg</p>
        <p className="text-sm text-muted-foreground tabular-nums">${price * (count ?? 0)}.00</p>
      </div>
      <NumberField
        size="sm"
        aria-label="Bags"
        value={count}
        onValueChange={setCount}
        min={1}
        max={20}
        className="w-26 shrink-0"
      />
    </div>
  );
}
