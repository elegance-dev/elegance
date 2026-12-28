import * as React from "react";
import { Card } from "@/components/elegance/card";
import {
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "@/components/elegance/menu";
import { Menubar, MenubarMenu, MenubarTrigger } from "@/components/elegance/menubar";
import { cn } from "@/lib/utils";

const sizes = { small: "text-sm", medium: "text-base", large: "text-xl" };
type Size = keyof typeof sizes;

export default function MenubarDemo() {
  const [size, setSize] = React.useState<Size>("medium");
  const [bold, setBold] = React.useState(false);
  const [notes, setNotes] = React.useState(true);
  return (
    <Card className="w-full max-w-140">
      <Menubar attached aria-label="Label editor">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenuContent>
            <MenuItem shortcut="Mod N">New label</MenuItem>
            <MenuSub>
              <MenuSubTrigger>Open recent</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>Bronze bowl</MenuItem>
                <MenuItem>Lace collar</MenuItem>
                <MenuItem>Sea chart, 1702</MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem shortcut="Mod P">Print</MenuItem>
          </MenuContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenuContent>
            <MenuItem shortcut="Mod Z">Undo</MenuItem>
            <MenuItem shortcut="Mod Shift Z" disabled>
              Redo
            </MenuItem>
            <MenuSeparator />
            <MenuItem shortcut="Mod F">Find</MenuItem>
          </MenuContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Text</MenubarTrigger>
          <MenuContent>
            <MenuCheckboxItem checked={bold} onCheckedChange={setBold}>
              Bold title
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuLabel>Size</MenuLabel>
              <MenuRadioGroup value={size} onValueChange={(next: Size) => setSize(next)}>
                <MenuRadioItem value="small">Small</MenuRadioItem>
                <MenuRadioItem value="medium">Medium</MenuRadioItem>
                <MenuRadioItem value="large">Large</MenuRadioItem>
              </MenuRadioGroup>
            </MenuGroup>
          </MenuContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenuContent>
            <MenuCheckboxItem checked={notes} onCheckedChange={setNotes}>
              Curator notes
            </MenuCheckboxItem>
          </MenuContent>
        </MenubarMenu>
      </Menubar>
      <div className={cn("grid min-h-44 content-start gap-1 px-5 py-4", sizes[size])}>
        <p className={bold ? "font-semibold" : undefined}>Tea bowl with crane</p>
        <p className="text-muted-foreground">Stoneware, about 1780. Found in a farmhouse near Lake Oru.</p>
        {notes && (
          <p className="mt-3 text-sm text-muted-foreground">Note: check the date with Ingrid before printing.</p>
        )}
      </div>
    </Card>
  );
}
