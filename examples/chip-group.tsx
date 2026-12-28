import * as React from "react";
import { Chip, ChipGroup, ChipList } from "@/components/elegance/chip-group";

const topics = [
  { value: "gardens", label: "Gardens", count: 24 },
  { value: "buildings", label: "Buildings", count: 61 },
  { value: "music", label: "Music", count: 18 },
  { value: "food", label: "Food", count: 37 },
  { value: "children", label: "For children", count: 12 },
  { value: "free", label: "Free entry", count: 45 },
];

export default function ChipGroupDemo() {
  return (
    <ChipGroup multiple defaultValue={["buildings", "free"]} aria-label="Topics" className="max-w-110">
      {topics.map((topic) => (
        <Chip key={topic.value} value={topic.value} count={topic.count}>
          {topic.label}
        </Chip>
      ))}
    </ChipGroup>
  );
}

export function PickOne() {
  const [time, setTime] = React.useState(["10:30"]);
  return (
    <ChipGroup value={time} onValueChange={(next) => next.length > 0 && setTime(next)} aria-label="Start time">
      {["9:00", "9:45", "10:30", "11:15", "14:00"].map((start) => (
        <Chip key={start} value={start} disabled={start === "11:15"}>
          {start}
        </Chip>
      ))}
    </ChipGroup>
  );
}

const inUse = [
  { value: "city", name: "City", label: "Porto" },
  { value: "rooms", name: "Rooms", label: "3 or more" },
  { value: "pets", label: "Pets welcome" },
  { value: "price", name: "Rent", label: "up to $1,400" },
];

export function Removable() {
  const [filters, setFilters] = React.useState(inUse);
  return (
    <ChipList
      aria-label="Active filters"
      className="max-w-140"
      items={filters}
      onRemove={(value) => setFilters(filters.filter((filter) => filter.value !== value))}
      onClear={() => setFilters([])}
    />
  );
}
