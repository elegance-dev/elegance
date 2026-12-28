import { Input } from "@/components/elegance/input";

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-90 gap-3">
      <Input aria-label="Company" defaultValue="Harbor Supply" />
      <Input aria-label="Website" placeholder="harborsupply.com" />
      <Input aria-label="Account number" defaultValue="4471 0092" disabled />
    </div>
  );
}

export function Small() {
  return <Input size="sm" aria-label="Filter by name" placeholder="Filter by name" className="max-w-56" />;
}
