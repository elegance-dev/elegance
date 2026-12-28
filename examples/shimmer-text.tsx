import * as React from "react";
import { Button } from "@/components/elegance/button";
import { ShimmerText } from "@/components/elegance/shimmer-text";

export default function ShimmerTextDemo() {
  const [running, setRunning] = React.useState(true);
  return (
    <div className="flex w-full max-w-110 items-center gap-3 rounded-xl border border-border bg-card py-2.5 ps-5 pe-2.5">
      <p role="status" className="min-w-0 flex-1">
        <ShimmerText running={running}>
          {running ? "Reading 214 packing slips" : "Stopped after 96 packing slips"}
        </ShimmerText>
      </p>
      <Button variant="ghost" size="sm" onClick={() => setRunning(!running)}>
        {running ? "Stop" : "Continue"}
      </Button>
    </div>
  );
}
