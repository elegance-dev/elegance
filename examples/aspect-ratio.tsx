import * as React from "react";
import { AspectRatio } from "@/components/elegance/aspect-ratio";
import { ToggleGroup, ToggleGroupItem } from "@/components/elegance/toggle-group";

const shapes = [
  { value: "wide", label: "Wide", ratio: 16 / 9 },
  { value: "photo", label: "Photo", ratio: 3 / 2 },
  { value: "square", label: "Square", ratio: 1 },
];

export default function AspectRatioDemo() {
  const [shape, setShape] = React.useState("wide");
  return (
    <div className="grid w-full max-w-100 gap-3">
      <ToggleGroup aria-label="Shape of the cover" value={[shape]} onValueChange={([next]) => next && setShape(next)}>
        {shapes.map(({ value, label }) => (
          <ToggleGroupItem key={value} value={value} className="px-3">
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <AspectRatio
        ratio={shapes.find((entry) => entry.value === shape)?.ratio}
        className="rounded-xl border border-border bg-muted"
      >
        <img src="/demo/cabin.svg" alt="A wooden cabin between pine trees" />
      </AspectRatio>
    </div>
  );
}
