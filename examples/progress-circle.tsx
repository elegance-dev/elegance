import * as React from "react";
import { Button } from "@/components/elegance/button";
import { ProgressCircle } from "@/components/elegance/progress-circle";

const chapters = 12;

export default function ProgressCircleDemo() {
  const [read, setRead] = React.useState(7);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <ProgressCircle
        size="lg"
        label="Course finished"
        value={read}
        max={chapters}
        valueText={`${read} of ${chapters}`}
      />
      <div className="grid gap-1">
        <h3 className="text-base font-semibold">Bread baking for beginners</h3>
        <p className="text-muted-foreground tabular-nums">
          {read} of {chapters} lessons done
        </p>
        <Button variant="secondary" className="mt-2 w-fit" onClick={() => setRead(read === chapters ? 0 : read + 1)}>
          {read === chapters ? "Start again" : `Finish lesson ${read + 1}`}
        </Button>
      </div>
    </div>
  );
}

const backups = [
  { name: "Front desk", state: "68 of 120 files", done: 68, total: 120 },
  { name: "Workshop", state: "Counting files" },
];

export function InRows() {
  return (
    <ul className="w-full max-w-80 divide-y divide-divider rounded-xl border border-border bg-card">
      {backups.map((backup) => (
        <li key={backup.name} className="flex items-center gap-3.5 px-5 py-3">
          <ProgressCircle label={`Backup of ${backup.name}`} value={backup.done} max={backup.total} />
          <div>
            <p className="font-semibold">{backup.name}</p>
            <p className="text-sm text-muted-foreground tabular-nums">{backup.state}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function InText() {
  return (
    <p className="flex items-center gap-2">
      <ProgressCircle size="sm" label="Update" value={40} />
      Installing the update. The screens restart when it is done.
    </p>
  );
}
