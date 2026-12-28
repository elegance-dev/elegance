import {
  TextAlignCenter,
  TextAlignLeft,
  TextAlignRight,
  TextB,
  TextItalic,
  TextUnderline,
} from "@phosphor-icons/react";
import { ToggleGroup, ToggleGroupItem } from "@/components/elegance/toggle-group";

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup defaultValue={["week"]} aria-label="Range">
      <ToggleGroupItem value="day" className="px-3">
        Day
      </ToggleGroupItem>
      <ToggleGroupItem value="week" className="px-3">
        Week
      </ToggleGroupItem>
      <ToggleGroupItem value="month" className="px-3">
        Month
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Icons() {
  return (
    <div className="flex flex-wrap gap-4">
      <ToggleGroup defaultValue={["left"]} aria-label="Alignment">
        <ToggleGroupItem value="left" aria-label="Left">
          <TextAlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Center">
          <TextAlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Right">
          <TextAlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup multiple defaultValue={["bold"]} aria-label="Style">
        <ToggleGroupItem value="bold" aria-label="Bold">
          <TextB />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <TextItalic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <TextUnderline />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
