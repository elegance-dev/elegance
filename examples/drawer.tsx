import { CaretRight, List } from "@phosphor-icons/react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Avatar } from "@/components/elegance/avatar";
import { Button } from "@/components/elegance/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/elegance/drawer";
import { Field, FieldLabel } from "@/components/elegance/field";
import { Textarea } from "@/components/elegance/textarea";

const stay = [
  ["Room", "Garden double, 12"],
  ["Arrival", "January 14, 2027, after 3 PM"],
  ["Departure", "January 17, 2027"],
  ["Guests", "2 adults, 1 child"],
  ["Paid", "$120.00 of $486.00"],
];

export default function DrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary">View reservation</Button>} />
      <DrawerContent closable>
        <DrawerHeader>
          <DrawerTitle>Reservation 4417</DrawerTitle>
          <DrawerDescription>Tomasz Zielinski</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="grid content-start gap-6">
          <dl className="divide-y divide-divider rounded-lg border border-border">
            {stay.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 px-3.5 py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Field>
            <FieldLabel>Note for the front desk</FieldLabel>
            <Textarea rows={3} defaultValue="Needs a cot in the room. Arrives by the late train." />
          </Field>
        </DrawerBody>
        <ActionBar>
          <DrawerClose render={<ActionBarButton variant="quiet">Close</ActionBarButton>} />
          <DrawerClose render={<ActionBarButton variant="primary">Save note</ActionBarButton>} />
        </ActionBar>
      </DrawerContent>
    </Drawer>
  );
}

const stops = [
  ["Mill Street", "2 min"],
  ["Town hall", "4 min"],
  ["Library", "7 min"],
  ["Orchard Lane", "9 min"],
  ["St. Anne's Hospital", "13 min"],
  ["Canal Bridge", "16 min"],
  ["Sports park", "18 min"],
  ["West Station", "22 min"],
  ["Harbor Road", "27 min"],
  ["Ferry terminal", "31 min"],
  ["Lighthouse", "36 min"],
  ["Old Quay", "41 min"],
  ["Shipyard", "45 min"],
  ["Beach", "52 min"],
];

export function BottomWithHeights() {
  return (
    <Drawer snapPoints={["22rem", 1]}>
      <DrawerTrigger render={<Button variant="secondary">Stops on line 14</Button>} />
      <DrawerContent side="bottom">
        <DrawerHeader>
          <DrawerTitle>Line 14 to Beach</DrawerTitle>
          <DrawerDescription>Next bus from Mill Street in 2 minutes</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="py-1.5">
          <ol className="divide-y divide-divider">
            {stops.map(([stop, time]) => (
              <li key={stop} className="flex items-baseline justify-between gap-4 py-2.5">
                <span>{stop}</span>
                <span className="text-sm text-muted-foreground tabular-nums">{time}</span>
              </li>
            ))}
          </ol>
        </DrawerBody>
        <ActionBar>
          <DrawerClose render={<ActionBarButton variant="quiet">Close</ActionBarButton>} />
          <ActionBarButton>Follow this bus</ActionBarButton>
        </ActionBar>
      </DrawerContent>
    </Drawer>
  );
}

const classes = [
  { name: "Early swim", time: "07:00", coach: "Mei Tanaka", places: 3 },
  { name: "Strength basics", time: "09:30", coach: "Kwame Boateng", places: 8 },
  { name: "Lunch yoga", time: "12:15", coach: "Ines Carvalho", places: 1 },
];

export function Nested() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary">Classes on Thursday</Button>} />
      <DrawerContent closable>
        <DrawerHeader>
          <DrawerTitle>Thursday, January 14</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="p-2">
          {classes.map((item) => (
            <Drawer key={item.name}>
              <DrawerTrigger className="option focus-edge min-h-12 px-3.5 hover:bg-accent active:bg-accent-press">
                <span className="w-12 text-muted-foreground tabular-nums">{item.time}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                <CaretRight weight="bold" className="size-3.5 rtl:rotate-180" />
              </DrawerTrigger>
              <DrawerContent closable>
                <DrawerHeader>
                  <DrawerTitle>{item.name}</DrawerTitle>
                  <DrawerDescription>Thursday, January 14, {item.time}</DrawerDescription>
                </DrawerHeader>
                <DrawerBody>
                  <div className="flex items-center gap-3">
                    <Avatar name={item.coach} decorative />
                    <div>
                      <p className="font-medium">{item.coach}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.places === 1 ? "1 spot left" : `${item.places} spots left`}
                      </p>
                    </div>
                  </div>
                </DrawerBody>
                <ActionBar>
                  <DrawerClose render={<ActionBarButton variant="quiet">Back</ActionBarButton>} />
                  <DrawerClose render={<ActionBarButton variant="primary">Book a spot</ActionBarButton>} />
                </ActionBar>
              </DrawerContent>
            </Drawer>
          ))}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

const pages = ["Collection", "Exhibitions", "Plan a visit", "For schools", "Shop"];

export function SideMenu() {
  return (
    <Drawer>
      <DrawerTrigger
        render={
          <Button variant="secondary">
            <List className="size-4.5" /> Menu
          </Button>
        }
      />
      <DrawerContent side="left" closable className="w-72">
        <DrawerHeader>
          <DrawerTitle>City Museum</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="p-2">
          <nav aria-label="Site">
            {pages.map((page, index) => (
              <a
                key={page}
                href={`#${page.toLowerCase().replaceAll(" ", "-")}`}
                aria-current={index === 1 ? "page" : undefined}
                className="option focus-edge min-h-10 px-3.5 font-medium hover:bg-accent aria-[current]:bg-accent"
              >
                {page}
              </a>
            ))}
          </nav>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
