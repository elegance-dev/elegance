import { CheckboxGroup, type CheckboxOption } from "@/components/elegance/checkbox-group";
import { FieldLegend, FieldSet } from "@/components/elegance/field";

const sections: CheckboxOption[] = [
  { value: "local", label: "Local news" },
  { value: "culture", label: "Culture" },
  { value: "sport", label: "Sports" },
  { value: "weather", label: "Weather warnings", description: "Sent as soon as they are issued" },
];

export default function CheckboxGroupDemo() {
  return (
    <FieldSet>
      <FieldLegend>Morning briefing</FieldLegend>
      <CheckboxGroup options={sections} selectAll="Every section" defaultValue={["local", "weather"]} />
    </FieldSet>
  );
}

const rooms: CheckboxOption[] = [
  {
    value: "ground",
    label: "Ground floor",
    options: [
      { value: "hall", label: "Entrance hall" },
      { value: "cloakroom", label: "Coat check" },
    ],
  },
  {
    value: "first",
    label: "Second floor",
    options: [
      {
        value: "galleries",
        label: "Galleries",
        options: [
          { value: "ceramics", label: "Ceramics" },
          { value: "textiles", label: "Textiles" },
        ],
      },
      { value: "archive", label: "Archive", description: "Needs a key from the registrar", disabled: true },
    ],
  },
];

export function Nested() {
  return (
    <FieldSet>
      <FieldLegend>Rooms this badge opens</FieldLegend>
      <CheckboxGroup options={rooms} defaultValue={["hall", "cloakroom", "ceramics"]} />
    </FieldSet>
  );
}
