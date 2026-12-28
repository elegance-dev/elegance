import * as React from "react";
import { CaretRight, DotsThree, FileAudio, FilePdf, FileText } from "@phosphor-icons/react";
import { Avatar } from "@/components/elegance/avatar";
import { Badge } from "@/components/elegance/badge";
import { Card, CardHeader, CardTitle } from "@/components/elegance/card";
import { Checkbox } from "@/components/elegance/checkbox";
import { IconButton } from "@/components/elegance/icon-button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/elegance/item";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/elegance/menu";

const patients = [
  { name: "Leila Haddad", note: "Knee, second visit", time: "09:20", src: "/demo/person-1.svg", here: true },
  { name: "Tomas Lind", note: "New patient, back pain", time: "09:40", here: false },
  { name: "Grace Mbeki", note: "Shoulder, last visit", time: "10:15", src: "/demo/person-4.svg", here: false },
];

export default function ItemDemo() {
  return (
    <ItemGroup className="max-w-120" aria-label="Appointments this morning">
      {patients.map((patient) => (
        <Item key={patient.name}>
          <ItemMedia>
            <Avatar name={patient.name} src={patient.src} size="lg" decorative />
          </ItemMedia>
          <ItemContent>
            <ItemTitle render={<a href={`#${patient.time}`} />}>{patient.name}</ItemTitle>
            <ItemDescription>{patient.note}</ItemDescription>
          </ItemContent>
          <ItemActions>
            {patient.here && (
              <Badge variant="plain" tone="success" dot className="text-sm max-sm:hidden">
                Arrived
              </Badge>
            )}
            <span className="ps-2 tabular-nums">{patient.time}</span>
            <CaretRight weight="bold" className="size-3.5 text-muted-foreground rtl:rotate-180" />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

const files = [
  { name: "Choir rehearsal, January 12", note: "48 minutes", icon: FileAudio },
  { name: "Score, second movement", note: "14 pages", icon: FilePdf },
  { name: "Seating for the spring concert", note: "Edited yesterday", icon: FileText, locked: true },
];

export function InsideCard() {
  const [open, setOpen] = React.useState(files[0].name);
  return (
    <Card className="w-full max-w-120">
      <CardHeader>
        <CardTitle>Shared files</CardTitle>
      </CardHeader>
      <ItemGroup variant="divided">
        {files.map(({ name, note, icon: Icon, locked }) => (
          <Item key={name} selected={open === name} disabled={locked}>
            <ItemMedia>
              <Icon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle render={<button type="button" onClick={() => setOpen(name)} />}>{name}</ItemTitle>
              <ItemDescription>{locked ? "Only the conductor can open this" : note}</ItemDescription>
            </ItemContent>
            {!locked && (
              <ItemActions className="-me-2">
                <Menu>
                  <MenuTrigger
                    render={
                      <IconButton label={`Options for ${name}`} size="sm">
                        <DotsThree weight="bold" className="size-4.5" />
                      </IconButton>
                    }
                  />
                  <MenuContent align="end">
                    <MenuItem>Rename</MenuItem>
                    <MenuItem>Download</MenuItem>
                    <MenuItem variant="destructive">Move to trash</MenuItem>
                  </MenuContent>
                </Menu>
              </ItemActions>
            )}
          </Item>
        ))}
      </ItemGroup>
    </Card>
  );
}

const extras = [
  { name: "Breakfast", note: "From 7 AM, in the garden room", price: "$14" },
  { name: "Late checkout", note: "Keep the room until 2 PM", price: "$25" },
  { name: "Parking", note: "Behind the hotel, one car", price: "Free" },
];

export function AsChoices() {
  return (
    <ItemGroup role="group" aria-label="Extras for your stay" className="max-w-120">
      {extras.map((extra, index) => (
        <Item key={extra.name} render={<label />}>
          <ItemMedia>
            <Checkbox defaultChecked={index === 0} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{extra.name}</ItemTitle>
            <ItemDescription>{extra.note}</ItemDescription>
          </ItemContent>
          <ItemActions className="font-semibold">{extra.price}</ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

const collections = ["Paintings", "Maps and prints", "Textiles", "Photographs"];

export function Plain() {
  const [current, setCurrent] = React.useState("Maps and prints");
  return (
    <ItemGroup variant="plain" size="sm" className="max-w-60" aria-label="Collections">
      {collections.map((name) => (
        <Item key={name} selected={current === name}>
          <ItemContent>
            <ItemTitle className="font-medium" render={<button type="button" onClick={() => setCurrent(name)} />}>
              {name}
            </ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}
