import * as React from "react";
import { Avatar } from "@/components/elegance/avatar";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectInput,
  MultiSelectItem,
} from "@/components/elegance/multi-select";

const allergens = [
  "Celery",
  "Crustaceans",
  "Eggs",
  "Fish",
  "Gluten",
  "Lupin",
  "Milk",
  "Mollusks",
  "Mustard",
  "Nuts",
  "Peanuts",
  "Sesame",
  "Soy",
  "Sulfites",
];

export default function MultiSelectDemo() {
  return (
    <Field className="w-80">
      <FieldLabel>Contains</FieldLabel>
      <MultiSelect items={allergens} defaultValue={["Gluten", "Milk", "Eggs", "Nuts", "Sesame"]}>
        <MultiSelectInput placeholder="Choose allergens" clearable />
        <MultiSelectContent empty="Not on the list of allergens">
          {(name: string) => (
            <MultiSelectItem key={name} value={name}>
              {name}
            </MultiSelectItem>
          )}
        </MultiSelectContent>
      </MultiSelect>
      <FieldDescription>Printed on the label of the walnut loaf.</FieldDescription>
    </Field>
  );
}

const crew = [
  {
    label: "Kitchen",
    items: [
      { value: "ines", label: "Ines Duarte" },
      { value: "tomasz", label: "Tomasz Lis" },
      { value: "wanjiru", label: "Wanjiru Kamau" },
    ],
  },
  {
    label: "Floor",
    items: [
      { value: "henrik", label: "Henrik Dahl" },
      { value: "leila", label: "Leila Aziz" },
      { value: "minh", label: "Minh Tran" },
    ],
  },
];

export function People() {
  return (
    <Field className="w-80">
      <FieldLabel>Friday evening</FieldLabel>
      <MultiSelect items={crew} defaultValue={[crew[0].items[0]]}>
        <MultiSelectInput placeholder="Add people" />
        <MultiSelectContent>
          {(team: (typeof crew)[number]) => (
            <MultiSelectGroup key={team.label} label={team.label} items={team.items}>
              {(person) => (
                <MultiSelectItem key={person.value} value={person}>
                  <Avatar name={person.label} size="xs" decorative />
                  {person.label}
                </MultiSelectItem>
              )}
            </MultiSelectGroup>
          )}
        </MultiSelectContent>
      </MultiSelect>
    </Field>
  );
}
