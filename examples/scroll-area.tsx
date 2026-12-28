import { Avatar } from "@/components/elegance/avatar";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/elegance/item";
import { ScrollArea } from "@/components/elegance/scroll-area";

const choir = [
  ["Noor Haddad", "Soprano"],
  ["Lina Okafor", "Soprano"],
  ["Mei Tanaka", "Soprano"],
  ["Rosa Delgado", "Alto"],
  ["Greta Lindqvist", "Alto"],
  ["Tomas Ferreira", "Tenor"],
  ["Samir Rahman", "Tenor"],
  ["Jonas Weber", "Bass"],
  ["Kwame Boateng", "Bass"],
];

export default function ScrollAreaDemo() {
  return (
    <Card className="w-full max-w-84">
      <CardHeader>
        <CardTitle>Winter concert</CardTitle>
        <CardDescription>9 singers have said yes</CardDescription>
      </CardHeader>
      <ScrollArea aria-label="Singers" className="h-72 rounded-b-xl border-t border-divider">
        <ItemGroup variant="divided" size="sm">
          {choir.map(([name, voice]) => (
            <Item key={name} className="px-5 py-2.5">
              <ItemMedia>
                <Avatar name={name} decorative />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
                <ItemDescription>{voice}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </ScrollArea>
    </Card>
  );
}

const rooms = [
  ["living-room", "Living room"],
  ["bedroom", "Bedroom"],
  ["kitchen", "Kitchen"],
  ["studio", "Studio"],
  ["cabin", "Cabin"],
];

export function Sideways() {
  return (
    <ScrollArea aria-label="Rooms" orientation="horizontal" className="w-full max-w-140">
      <div className="flex w-max gap-4 pb-4">
        {rooms.map(([image, name]) => (
          <figure key={image} className="w-44">
            <img src={`/demo/${image}.svg`} alt="" className="aspect-3/2 w-full rounded-lg object-cover" />
            <figcaption className="mt-2">{name}</figcaption>
          </figure>
        ))}
      </div>
    </ScrollArea>
  );
}
