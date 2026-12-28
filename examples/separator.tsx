import { Separator } from "@/components/elegance/separator";

export default function SeparatorDemo() {
  return (
    <div className="grid w-full max-w-90 gap-4">
      <p>Harbor Supply</p>
      <Separator />
      <div className="flex h-5 items-center gap-3 text-muted-foreground">
        Orders <Separator orientation="vertical" /> Customers <Separator orientation="vertical" /> Reports
      </div>
      <Separator label="or" />
    </div>
  );
}
