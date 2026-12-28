import * as React from "react";
import { UserPlus } from "@phosphor-icons/react";
import { AvatarGroup, AvatarGroupButton } from "@/components/elegance/avatar-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/elegance/table";

const crew = [
  { name: "Amara Obi", detail: "Director", src: "/demo/person-1.svg" },
  { name: "Rafael Costa", detail: "Lighting" },
  { name: "Mei Tanaka", detail: "Costumes", src: "/demo/person-3.svg" },
  { name: "Jonas Weber", detail: "Sound" },
  { name: "Leila Haddad", detail: "Stage manager" },
  { name: "Tomas Lind", detail: "Set building" },
  { name: "Priya Nair", detail: "Front of house" },
];

export default function AvatarGroupDemo() {
  return <AvatarGroup aria-label="People on this production" people={crew} />;
}

export function WithActions() {
  const [people, setPeople] = React.useState(crew.slice(0, 3));
  const [chosen, setChosen] = React.useState("Choose someone to see what they do.");
  return (
    <div className="grid justify-items-start gap-2.5">
      <AvatarGroup
        aria-label="People on this production"
        people={people}
        onSelect={(person) => setChosen(`${person.name}, ${person.detail?.toLowerCase()}`)}
      >
        {people.length < crew.length && (
          <AvatarGroupButton label="Add someone" onClick={() => setPeople(crew.slice(0, people.length + 1))}>
            <UserPlus />
          </AvatarGroupButton>
        )}
      </AvatarGroup>
      <p role="status" className="text-sm text-muted-foreground">
        {chosen}
      </p>
    </div>
  );
}

const shows = [
  { title: "The Lighthouse", opens: "Jan 16", people: crew },
  { title: "Winter Songs", opens: "Jan 30", people: crew.slice(2, 5) },
  { title: "Two Rooms", opens: "Feb 12", people: crew.slice(0, 1) },
];

export function InTable() {
  return (
    <Table aria-label="Productions" framed>
      <TableHeader>
        <TableRow>
          <TableHead>Production</TableHead>
          <TableHead>Opens</TableHead>
          <TableHead>Crew</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shows.map((show) => (
          <TableRow key={show.title}>
            <TableCell className="font-semibold">{show.title}</TableCell>
            <TableCell>{show.opens}</TableCell>
            <TableCell>
              <AvatarGroup plain max={2} aria-label={`Crew of ${show.title}`} people={show.people} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
