import { Input } from "@/components/elegance/input";
import { Label } from "@/components/elegance/label";

export default function LabelDemo() {
  return (
    <div className="grid w-full max-w-80 gap-1.5">
      <Label htmlFor="label-demo">Project name</Label>
      <Input id="label-demo" defaultValue="Spring catalog" />
    </div>
  );
}
