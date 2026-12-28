import * as React from "react";
import { Button } from "@/components/elegance/button";
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from "@/components/elegance/empty";
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { SearchField } from "@/components/elegance/search-field";

export default function EmptyDemo() {
  return (
    <Empty framed className="max-w-140">
      <EmptyTitle>No guests on the list yet</EmptyTitle>
      <EmptyDescription>
        Add them one by one, or bring a list from a spreadsheet. Invitations go out later.
      </EmptyDescription>
      <EmptyActions>
        <Button>Add a guest</Button>
        <Button variant="ghost">Import a list</Button>
      </EmptyActions>
    </Empty>
  );
}

const plants = [
  { name: "Bay laurel", stock: 14 },
  { name: "Climbing rose", stock: 6 },
  { name: "Lavender", stock: 40 },
  { name: "Olive tree", stock: 3 },
];

export function NothingFound() {
  const [query, setQuery] = React.useState("lemon");
  const found = plants.filter((plant) => plant.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="grid w-full max-w-100 gap-3">
      <SearchField value={query} onValueChange={setQuery} placeholder="Search plants" />
      {found.length > 0 ? (
        <ItemGroup aria-label="Plants">
          {found.map((plant) => (
            <Item key={plant.name}>
              <ItemContent>
                <ItemTitle>{plant.name}</ItemTitle>
              </ItemContent>
              <ItemActions className="tabular-nums">{plant.stock} in stock</ItemActions>
            </Item>
          ))}
        </ItemGroup>
      ) : (
        <Empty framed role="status">
          <EmptyTitle>No plants match “{query}”</EmptyTitle>
          <EmptyDescription>Check the spelling, or look through all {plants.length} plants.</EmptyDescription>
          <EmptyActions>
            <Button variant="secondary" onClick={() => setQuery("")}>
              Show all plants
            </Button>
          </EmptyActions>
        </Empty>
      )}
    </div>
  );
}

export function NoAccess() {
  const [asked, setAsked] = React.useState(false);
  return (
    <Empty framed className="max-w-140">
      <EmptyTitle>You cannot see the salaries</EmptyTitle>
      <EmptyDescription role="status">
        {asked
          ? "Ines Duarte got your request. You will get an email when she answers."
          : "Only people in the finance team can. Ines Duarte can add you to it."}
      </EmptyDescription>
      <EmptyActions>
        <Button variant="secondary" onClick={() => setAsked(!asked)}>
          {asked ? "Take the request back" : "Ask Ines for access"}
        </Button>
      </EmptyActions>
    </Empty>
  );
}
