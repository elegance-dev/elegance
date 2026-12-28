import * as React from "react";
import { Bell, CalendarBlank } from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";
import { ExpandingSearchField, SearchField } from "@/components/elegance/search-field";

const rooms = ["Reading room", "Map archive", "Print studio", "Children's corner", "Listening booth", "Study hall"];

export default function SearchFieldDemo() {
  const [query, setQuery] = React.useState("");
  const found = rooms.filter((room) => room.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="grid w-full max-w-90 gap-3">
      <SearchField placeholder="Search rooms" shortcut="/" value={query} onValueChange={setQuery} />
      <ul className="min-h-36 text-muted-foreground">
        {found.map((room) => (
          <li key={room}>{room}</li>
        ))}
        {found.length === 0 && <li>No room is called that.</li>}
      </ul>
    </div>
  );
}

export function Loading() {
  return <SearchField size="sm" placeholder="Search members" defaultValue="Oyelaran" loading className="max-w-64" />;
}

export function GrowsFromAnIcon() {
  return (
    <header className="flex w-full max-w-120 items-center gap-1 rounded-xl border border-border bg-card py-2 ps-5 pe-2">
      <span className="me-auto font-semibold">Alder Library</span>
      <ExpandingSearchField placeholder="Search the catalog" width="14rem" />
      <IconButton label="Events">
        <CalendarBlank className="size-4.5" />
      </IconButton>
      <IconButton label="Notices">
        <Bell className="size-4.5" />
      </IconButton>
    </header>
  );
}
