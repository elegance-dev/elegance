import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { RelativeTime } from "@/components/elegance/relative-time";

const now = new Date(2027, 0, 13, 14, 20);

const changes = [
  { title: "Roof repair approved", by: "Marta Lindqvist", at: new Date(2027, 0, 13, 14, 6) },
  { title: "Two photos added", by: "Tunde Bakare", at: new Date(2027, 0, 13, 9, 45) },
  { title: "Estimate sent to the owner", by: "Marta Lindqvist", at: new Date(2027, 0, 12, 17, 30) },
  { title: "Inspection booked", by: "Joon-ho Pak", at: new Date(2026, 11, 28, 11, 0) },
];

export default function RelativeTimeDemo() {
  return (
    <ItemGroup className="max-w-110">
      {changes.map((change) => (
        <Item key={change.title}>
          <ItemContent>
            <ItemTitle>{change.title}</ItemTitle>
            <ItemDescription>{change.by}</ItemDescription>
          </ItemContent>
          <ItemActions className="text-sm text-muted-foreground">
            <RelativeTime date={change.at} now={now} maxDays={7} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

export function WithinText() {
  return (
    <p>
      The next bus leaves <RelativeTime date={new Date(2027, 0, 13, 14, 28)} now={now} className="font-semibold" />, the
      last one <RelativeTime date={new Date(2027, 0, 13, 23, 50)} now={now} className="font-semibold" />.
    </p>
  );
}
