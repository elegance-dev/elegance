import { Switch, SwitchField } from "@/components/elegance/switch";

export default function SwitchDemo() {
  return (
    <div className="grid w-full max-w-90 gap-4">
      <SwitchField label="Two-step sign-in" description="Ask for a code on new devices." defaultChecked />
      <SwitchField label="Show my profile" description="People can find you by name." />
      <SwitchField label="Usage reports" description="Managed by your organization." disabled />
    </div>
  );
}

export function WithoutLabel() {
  return <Switch aria-label="Notifications" defaultChecked />;
}
