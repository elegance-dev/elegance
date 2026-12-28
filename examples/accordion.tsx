import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/elegance/accordion";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Card, CardHeader, CardTitle } from "@/components/elegance/card";
import { CheckboxField } from "@/components/elegance/checkbox";

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["arrival"]} className="max-w-140">
      <AccordionItem value="arrival">
        <AccordionTrigger>When can we check in?</AccordionTrigger>
        <AccordionContent>
          Rooms are ready from 3 PM. If you arrive early, leave your bags at the front desk and use the lounge until
          your room is ready.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="pets">
        <AccordionTrigger>Are dogs allowed?</AccordionTrigger>
        <AccordionContent>
          Yes, in ground-floor rooms. The fee is $18 per night, and we put out a bed and a bowl.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="parking">
        <AccordionTrigger>Where can we park?</AccordionTrigger>
        <AccordionContent>
          Parking behind the house is free for guests. Two places have a charger for electric cars.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="cancel">
        <AccordionTrigger>What does it cost to cancel?</AccordionTrigger>
        <AccordionContent>
          Nothing until two days before you arrive. After that we charge the first night.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

const groups = [
  { id: "room", label: "Room", options: ["Living room", "Bedroom", "Kitchen", "Hall"] },
  { id: "material", label: "Material", options: ["Oak", "Linen", "Stoneware", "Brass"] },
  { id: "delivery", label: "Delivery", options: ["Within 3 days", "Pick up in store"] },
];

export function InsideCard() {
  const [chosen, setChosen] = useState(["Bedroom", "Hall", "Oak"]);
  const toggle = (option: string, checked: boolean) =>
    setChosen((now) => (checked ? [...now, option] : now.filter((entry) => entry !== option)));
  return (
    <Card className="w-full max-w-88">
      <CardHeader>
        <CardTitle>Filter products</CardTitle>
      </CardHeader>
      <Accordion multiple variant="divided" defaultValue={["room"]}>
        {groups.map(({ id, label, options }) => (
          <AccordionItem key={id} value={id}>
            <AccordionTrigger detail={options.filter((option) => chosen.includes(option)).join(", ")}>
              {label}
            </AccordionTrigger>
            <AccordionContent className="grid gap-2.5 text-foreground">
              {options.map((option) => (
                <CheckboxField
                  key={option}
                  label={option}
                  checked={chosen.includes(option)}
                  onCheckedChange={(checked) => toggle(option, checked)}
                />
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <ActionBar>
        <ActionBarButton variant="quiet" onClick={() => setChosen([])}>
          Clear all
        </ActionBarButton>
        <ActionBarButton>Show products</ActionBarButton>
      </ActionBar>
    </Card>
  );
}
