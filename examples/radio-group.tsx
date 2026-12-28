import { RadioGroup, RadioOption } from "@/components/elegance/radio-group";

export default function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="team" aria-label="Who can see this page">
      <RadioOption value="me" label="Only me" />
      <RadioOption value="team" label="My team" description="Everyone in Harbor Supply" />
      <RadioOption value="link" label="Anyone with the link" description="No account needed" />
    </RadioGroup>
  );
}
