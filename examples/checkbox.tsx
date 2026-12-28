import { Checkbox, CheckboxField } from "@/components/elegance/checkbox";

export default function CheckboxDemo() {
  return (
    <div className="grid gap-3">
      <CheckboxField label="Weekly summary" description="Sent every Monday morning." defaultChecked />
      <CheckboxField label="Product news" description="A few times a year." />
      <CheckboxField label="Billing notices" description="Always on for account owners." defaultChecked disabled />
    </div>
  );
}

export function WithoutLabel() {
  return (
    <div className="flex items-center gap-4">
      <Checkbox aria-label="Select row 1" />
      <Checkbox aria-label="Select row 2" defaultChecked />
      <Checkbox aria-label="Select all rows" indeterminate />
    </div>
  );
}
