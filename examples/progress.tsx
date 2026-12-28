import * as React from "react";
import { Button } from "@/components/elegance/button";
import { Progress } from "@/components/elegance/progress";

const photos = 48;

export default function ProgressDemo() {
  const [done, setDone] = React.useState(31);
  const [running, setRunning] = React.useState(false);
  React.useEffect(() => {
    if (!running) return;
    if (done === photos) return setRunning(false);
    const next = window.setTimeout(() => setDone(done + 1), 140);
    return () => clearTimeout(next);
  }, [running, done]);
  const press = () => {
    if (done === photos) setDone(0);
    setRunning(!running);
  };
  return (
    <div className="grid w-full max-w-100 gap-5">
      <Progress
        label={done === photos ? "All photos are uploaded" : "Uploading photos"}
        value={done}
        max={photos}
        valueText={`${done} of ${photos}`}
        note={done === photos ? "You can close this page." : "Keep this page open until all are uploaded."}
      />
      <Button variant="secondary" className="w-fit" onClick={press}>
        {running ? "Pause" : done === photos ? "Upload again" : "Continue"}
      </Button>
    </div>
  );
}

export function UnknownTotal() {
  return (
    <div className="w-full max-w-100">
      <Progress label="Looking for members in the old list" valueText="214 so far" />
    </div>
  );
}
