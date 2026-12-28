import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/elegance/select";

const statuses = [
  { value: "any", label: "Any status", detail: "148" },
  { value: "pack", label: "To pack", detail: "12" },
  { value: "shipped", label: "Shipped", detail: "38" },
  { value: "delivered", label: "Delivered", detail: "94" },
  { value: "failed", label: "Payment failed", detail: "4" },
];

export default function SelectDemo() {
  return (
    <Field className="w-72">
      <FieldLabel>Status</FieldLabel>
      <Select items={statuses} defaultValue="any">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {statuses.map((status) => (
            <SelectItem key={status.value} value={status.value} detail={status.detail}>
              {status.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

const access = [
  { value: "view", label: "View" },
  { value: "comment", label: "View and leave comments" },
  { value: "edit", label: "Edit everything" },
];

export function Compact() {
  return (
    <div className="flex w-72 items-center justify-between gap-3">
      <span>Mei Tanaka</span>
      <Select items={access} defaultValue="view">
        <SelectTrigger size="sm" aria-label="Access of Mei Tanaka" className="w-fit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent wide>
          {access.map((entry) => (
            <SelectItem key={entry.value} value={entry.value}>
              {entry.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const zones = {
  Europe: ["Lisbon", "Berlin", "Helsinki"],
  Americas: ["New York", "Chicago", "Los Angeles"],
};

export function Grouped() {
  return (
    <Field className="w-72">
      <FieldLabel>Time zone</FieldLabel>
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose a city" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(zones).map(([name, cities], index) => (
            <SelectGroup key={name}>
              {index > 0 && <SelectSeparator />}
              <SelectLabel>{name}</SelectLabel>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>Reports use this time zone.</FieldDescription>
    </Field>
  );
}
