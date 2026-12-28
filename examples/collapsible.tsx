import { CaretUpDown } from "@phosphor-icons/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/elegance/collapsible";
import { DescriptionItem, DescriptionList } from "@/components/elegance/description-list";
import { Field, FieldDescription, FieldLabel } from "@/components/elegance/field";
import { IconButton } from "@/components/elegance/icon-button";
import { Input } from "@/components/elegance/input";

export default function CollapsibleDemo() {
  return (
    <Card className="w-full max-w-96">
      <CardHeader>
        <CardTitle>Workshop rental, January 14</CardTitle>
        <CardDescription>Bench 3, 9 AM to 5 PM</CardDescription>
      </CardHeader>
      <Collapsible className="border-t border-divider">
        <CollapsibleContent>
          <DescriptionList layout="summary" className="border-b border-divider">
            <DescriptionItem label="Bench for a day">$64.00</DescriptionItem>
            <DescriptionItem label="Table saw, 2 hours">$22.00</DescriptionItem>
            <DescriptionItem label="Safety course">$15.00</DescriptionItem>
            <DescriptionItem label="Member discount">-$10.10</DescriptionItem>
          </DescriptionList>
        </CollapsibleContent>
        <CardContent className="flex items-baseline justify-between py-2.5">
          <CollapsibleTrigger openLabel="Hide the details">Show the details</CollapsibleTrigger>
          <span className="text-lg font-semibold tabular-nums">$90.90</span>
        </CardContent>
      </Collapsible>
    </Card>
  );
}

export function MoreFields() {
  return (
    <div className="grid w-full max-w-88 gap-3">
      <Field>
        <FieldLabel>Name of the list</FieldLabel>
        <Input defaultValue="Spring volunteers" />
      </Field>
      <Collapsible>
        <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
        <CollapsibleContent className="grid gap-5 pt-2">
          <Field>
            <FieldLabel>Reply address</FieldLabel>
            <Input type="email" placeholder="hello@riverside.example" />
            <FieldDescription>Replies to messages from this list go here.</FieldDescription>
          </Field>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

const files = ["Floor plan.pdf", "Fire exits.pdf", "Lighting.dwg", "Sound check.pdf", "Seating.xlsx"];

export function YourOwnButton() {
  return (
    <Collapsible className="w-full max-w-88 overflow-clip rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between py-2 ps-5 pe-2.5">
        <p className="font-semibold">5 files for the stage crew</p>
        <CollapsibleTrigger
          render={
            <IconButton label="Show or hide the rest">
              <CaretUpDown className="size-4.5" />
            </IconButton>
          }
        />
      </div>
      {files.slice(0, 2).map((file) => (
        <p key={file} className="border-t border-divider px-5 py-2.5">
          {file}
        </p>
      ))}
      <CollapsibleContent>
        {files.slice(2).map((file) => (
          <p key={file} className="border-t border-divider px-5 py-2.5">
            {file}
          </p>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
