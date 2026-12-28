import * as React from "react";
import { DownloadSimple, Plus, Trash } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Save changes</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="quiet">Skip</Button>
      <Button variant="destructive">Delete</Button>
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Plus weight="bold" className="size-4" /> New project
      </Button>
      <Button variant="secondary">
        <DownloadSimple className="size-4.5" /> Export
      </Button>
      <Button variant="secondary" size="icon" aria-label="Delete">
        <Trash className="size-4.5" />
      </Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}

export function Status() {
  const [status, setStatus] = React.useState<"idle" | "pending" | "done">("idle");
  const save = () => {
    setStatus("pending");
    setTimeout(() => setStatus("done"), 1400);
    setTimeout(() => setStatus("idle"), 3000);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button status={status} onClick={save}>
        Save changes
      </Button>
      <Button disabled>Not available</Button>
    </div>
  );
}
