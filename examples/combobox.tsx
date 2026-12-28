import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  useComboboxSearch,
} from "@/components/elegance/combobox";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";

const instruments = [
  "Accordion",
  "Bassoon",
  "Cello",
  "Clarinet",
  "Double bass",
  "Flute",
  "French horn",
  "Guitar",
  "Harp",
  "Oboe",
  "Percussion",
  "Piano",
  "Saxophone",
  "Trombone",
  "Trumpet",
  "Viola",
  "Violin",
];

export default function ComboboxDemo() {
  return (
    <Field className="w-80">
      <FieldLabel>Instrument</FieldLabel>
      <Combobox items={instruments} defaultValue="Cello">
        <ComboboxInput placeholder="Type or choose" clearable />
        <ComboboxContent empty="We do not teach this instrument yet">
          {(name: string) => (
            <ComboboxItem key={name} value={name}>
              {name}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Lessons are matched to a teacher of this instrument.</FieldDescription>
    </Field>
  );
}

type Airport = { value: string; label: string };

const airports: { label: string; items: Airport[] }[] = [
  {
    label: "Italy",
    items: [
      { value: "BLQ", label: "Bologna" },
      { value: "CTA", label: "Catania" },
      { value: "MXP", label: "Milan" },
    ],
  },
  {
    label: "Portugal",
    items: [
      { value: "FAO", label: "Faro" },
      { value: "LIS", label: "Lisbon" },
      { value: "OPO", label: "Porto" },
    ],
  },
  {
    label: "Spain",
    items: [
      { value: "BIO", label: "Bilbao" },
      { value: "MAD", label: "Madrid" },
      { value: "SVQ", label: "Seville" },
    ],
  },
];

export function Grouped() {
  return (
    <Field className="w-80">
      <FieldLabel>Flying to</FieldLabel>
      <Combobox items={airports}>
        <ComboboxInput placeholder="City" />
        <ComboboxContent>
          {(country: (typeof airports)[number]) => (
            <ComboboxGroup key={country.label} label={country.label} items={country.items}>
              {(airport) => (
                <ComboboxItem key={airport.value} value={airport} detail={airport.value}>
                  {airport.label}
                </ComboboxItem>
              )}
            </ComboboxGroup>
          )}
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

export function AddsNewOnes() {
  const [suppliers, setSuppliers] = React.useState(["Alder Mill", "Costa Dairy", "Fenwick Farm", "Orchard Row"]);
  return (
    <Field className="w-80">
      <FieldLabel>Supplier</FieldLabel>
      <Combobox
        items={suppliers}
        create={(text) => text}
        onValueChange={(name) => name && !suppliers.includes(name) && setSuppliers([...suppliers, name].sort())}
      >
        <ComboboxInput placeholder="Choose or type a new name" />
        <ComboboxContent>
          {(name: string) => (
            <ComboboxItem key={name} value={name}>
              {name}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

const members = [
  { value: "1042", label: "Amara Okafor", since: "2019" },
  { value: "1077", label: "Amir Haddad", since: "2021" },
  { value: "1103", label: "Marta Silva", since: "2022" },
  { value: "1118", label: "Mario Conti", since: "2022" },
  { value: "1160", label: "Tamar Levi", since: "2024" },
  { value: "1204", label: "Yuna Park", since: "2026" },
];

const findMembers = async (text: string) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return members.filter((member) => member.label.toLowerCase().includes(text.toLowerCase()));
};

export function FromServer() {
  const { root, loading, empty } = useComboboxSearch(findMembers);
  return (
    <Field className="w-80">
      <FieldLabel>Member</FieldLabel>
      <Combobox {...root}>
        <ComboboxInput icon={<MagnifyingGlass />} placeholder="Find by name" loading={loading} />
        <ComboboxContent empty={empty}>
          {(member: (typeof members)[number]) => (
            <ComboboxItem key={member.value} value={member} detail={`Since ${member.since}`}>
              {member.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
