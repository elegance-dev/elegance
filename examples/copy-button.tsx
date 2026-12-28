import { CopyButton, CopyField } from "@/components/elegance/copy-button";
import { DescriptionItem, DescriptionList } from "@/components/elegance/description-list";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";

const address = `Harbor Clinic
14 Quay Street, second floor
Porto Azul 4050`;

export default function CopyButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton value={address}>Copy address</CopyButton>
      <CopyButton value={address} label="Copy address" />
    </div>
  );
}

export function WithValue() {
  return (
    <Field className="w-full max-w-100">
      <FieldLabel>Invite link</FieldLabel>
      <CopyField value="https://choir.example.org/join/7f3k-22mq" />
      <FieldDescription>Anyone with this link can join until January 31, 2027.</FieldDescription>
    </Field>
  );
}

const details = [
  { label: "Account holder", value: "Riverside Food Bank" },
  { label: "Account number", value: "0042 7719 3308" },
  { label: "Payment note", value: "DONATION 2027" },
];

export function InDetails() {
  return (
    <DescriptionList framed className="max-w-110">
      {details.map(({ label, value }) => (
        <DescriptionItem
          key={label}
          label={label}
          action={<CopyButton size="sm" value={value} label={`Copy ${label.toLowerCase()}`} />}
        >
          {value}
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}
