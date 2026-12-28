import * as React from "react";
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  DownloadSimple,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Path,
  Ruler,
  TextAlignCenter,
  TextAlignLeft,
  TextAlignRight,
  TextB,
  TextStrikethrough,
  TextUnderline,
} from "@phosphor-icons/react";
import { Card } from "@/components/elegance/card";
import {
  Toolbar,
  ToolbarButton,
  ToolbarChoice,
  ToolbarGroup,
  ToolbarSelect,
  ToolbarToggle,
} from "@/components/elegance/toolbar";
import { cn } from "@/lib/utils";

const start = { style: "text", bold: true, underline: false, strike: false, align: "left" };

const styles = [
  { value: "title", label: "Title" },
  { value: "text", label: "Body text" },
  { value: "small", label: "Small print" },
];
const looks: Record<string, string> = { title: "text-xl", text: "text-base", small: "text-sm" };
const sides: Record<string, string> = { left: "text-start", center: "text-center", right: "text-end" };

export default function ToolbarDemo() {
  const [steps, setSteps] = React.useState([start]);
  const [index, setIndex] = React.useState(0);
  const now = steps[index];
  const change = (part: Partial<typeof start>) => {
    setSteps([...steps.slice(0, index + 1), { ...now, ...part }]);
    setIndex(index + 1);
  };
  return (
    <Card className="w-full max-w-160">
      <Toolbar attached aria-label="Text tools">
        <ToolbarGroup label="History">
          <ToolbarButton
            label="Undo"
            shortcut="Mod Z"
            icon={<ArrowCounterClockwise />}
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
          />
          <ToolbarButton
            label="Redo"
            shortcut="Mod Shift Z"
            icon={<ArrowClockwise />}
            disabled={index === steps.length - 1}
            onClick={() => setIndex(index + 1)}
          />
        </ToolbarGroup>
        <ToolbarSelect
          label="Text style"
          options={styles}
          value={now.style}
          onValueChange={(style) => change({ style })}
        />
        <ToolbarGroup label="Letters">
          <ToolbarToggle
            label="Bold"
            shortcut="Mod B"
            icon={<TextB />}
            pressed={now.bold}
            onPressedChange={(bold) => change({ bold })}
          />
          <ToolbarToggle
            label="Underline"
            shortcut="Mod U"
            icon={<TextUnderline />}
            pressed={now.underline}
            onPressedChange={(underline) => change({ underline })}
          />
          <ToolbarToggle
            label="Strikethrough"
            icon={<TextStrikethrough />}
            pressed={now.strike}
            onPressedChange={(strike) => change({ strike })}
          />
        </ToolbarGroup>
        <ToolbarChoice
          label="Align"
          value={now.align}
          onValueChange={(align) => change({ align })}
          options={[
            { value: "left", label: "Left", icon: <TextAlignLeft /> },
            { value: "center", label: "Center", icon: <TextAlignCenter /> },
            { value: "right", label: "Right", icon: <TextAlignRight /> },
          ]}
        />
      </Toolbar>
      <p className={cn("min-h-36 px-5 py-4 text-pretty", looks[now.style], sides[now.align])}>
        <span
          className={cn(
            now.bold && "font-semibold",
            now.underline && "underline underline-offset-3",
            now.strike && "line-through",
          )}
        >
          The band plays outside on Saturday if it stays dry.
        </span>{" "}
        If it rains, we move to the sports hall and open the doors half an hour later.
      </p>
    </Card>
  );
}

export function WithMoreMenu() {
  const [zoom, setZoom] = React.useState(100);
  const [tool, setTool] = React.useState("path");
  const [lengths, setLengths] = React.useState(true);
  return (
    <div className="grid w-full max-w-80 grid-cols-1 gap-3">
      <Toolbar aria-label="Trail map tools">
        <ToolbarChoice
          label="Tool"
          value={tool}
          onValueChange={setTool}
          options={[
            { value: "path", label: "Draw" },
            { value: "area", label: "Mark" },
            { value: "erase", label: "Erase" },
          ]}
        />
        <ToolbarGroup label="Zoom">
          <ToolbarButton
            label="Zoom out"
            icon={<MagnifyingGlassMinus />}
            disabled={zoom === 50}
            onClick={() => setZoom(zoom - 25)}
          />
          <ToolbarButton
            label="Zoom in"
            icon={<MagnifyingGlassPlus />}
            disabled={zoom === 200}
            onClick={() => setZoom(zoom + 25)}
          />
        </ToolbarGroup>
        <ToolbarGroup label="Trail">
          <ToolbarToggle label="Show lengths" icon={<Ruler />} pressed={lengths} onPressedChange={setLengths} />
          <ToolbarButton label="Smooth the line" icon={<Path />} />
          <ToolbarButton label="Download" icon={<DownloadSimple />} />
        </ToolbarGroup>
      </Toolbar>
      <p className="text-sm text-muted-foreground tabular-nums">
        Beech Hollow trail{lengths && ", 4.6 km"}, shown at {zoom}%
      </p>
    </div>
  );
}
