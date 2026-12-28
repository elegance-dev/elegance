import * as React from "react";
import { CalendarBlank, EnvelopeSimple, Export, FolderSimple, Package, Plus, Tag, Users } from "@phosphor-icons/react";
import { Command, CommandDialog, CommandTrigger, type CommandSection } from "@/components/elegance/command";

const groups: CommandSection[] = [
  {
    label: "Go to",
    items: [
      { id: "orders", label: "Orders", icon: <Package />, shortcut: "G O", keywords: ["sales"] },
      { id: "products", label: "Products", icon: <Tag />, shortcut: "G P", keywords: ["stock"] },
      { id: "customers", label: "Customers", icon: <Users />, shortcut: "G C", keywords: ["people"] },
      { id: "calendar", label: "Delivery calendar", icon: <CalendarBlank /> },
    ],
  },
  {
    label: "Order 2041",
    items: [
      {
        id: "move",
        label: "Move to",
        icon: <FolderSimple />,
        page: {
          placeholder: "Move order 2041 to",
          groups: [
            {
              label: "Stages",
              items: [
                { id: "to-pack", label: "To pack", current: true },
                { id: "packed", label: "Packed" },
                { id: "shipped", label: "Shipped" },
                { id: "on-hold", label: "On hold", detail: "Stops the delivery email" },
              ],
            },
          ],
        },
      },
      { id: "email", label: "Email the customer", icon: <EnvelopeSimple />, detail: "Ada Moreno" },
    ],
  },
  {
    label: "Do",
    items: [
      { id: "new", label: "New order", icon: <Plus />, shortcut: "N", keywords: ["create", "add"] },
      { id: "export", label: "Export orders", icon: <Export />, shortcut: "E", keywords: ["download", "csv"] },
    ],
  },
];

export default function CommandDemo() {
  const [chosen, setChosen] = React.useState("");
  return (
    <div className="grid w-full max-w-80 gap-2">
      <CommandDialog trigger={<CommandTrigger />} groups={groups} onSelect={(entry) => setChosen(entry.label)} />
      <p role="status" className="h-5 text-sm text-muted-foreground">
        {chosen && `Chosen: ${chosen}`}
      </p>
    </div>
  );
}

export function InsidePage() {
  return <Command className="w-full max-w-120" groups={groups} />;
}
