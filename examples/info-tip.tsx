import { CardGrid } from "@/components/elegance/card";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";
import { InfoTip } from "@/components/elegance/info-tip";
import { Input } from "@/components/elegance/input";

export default function InfoTipDemo() {
  return (
    <CardGrid className="w-full max-w-120">
      <div>
        <p className="text-sm text-muted-foreground">Donations</p>
        <p className="text-2xl font-semibold tracking-tight">$18,240</p>
      </div>
      <div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          Net amount
          <InfoTip label="About net amount">
            Donations minus card fees and refunds. This is what reaches the bank account.
          </InfoTip>
        </p>
        <p className="text-2xl font-semibold tracking-tight">$17,506</p>
      </div>
    </CardGrid>
  );
}

export function BesideLabel() {
  return (
    <Field className="w-full max-w-80">
      <div className="flex items-center gap-1">
        <FieldLabel>Tax ID</FieldLabel>
        <InfoTip label="Where to find your tax ID" align="start">
          It is on the first page of your yearly tax letter, at the top right. It starts with two letters.
        </InfoTip>
      </div>
      <Input placeholder="NL 0043 8812 5" />
      <FieldDescription>Printed on every invoice you send.</FieldDescription>
    </Field>
  );
}
