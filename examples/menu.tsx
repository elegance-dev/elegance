import * as React from "react";
import { Archive, CaretDown, Copy, DotsThree, FolderSimple, PencilSimple, Trash } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/elegance/menu";

export default function MenuDemo() {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button variant="secondary">
            Actions <CaretDown weight="bold" className="size-3.5 text-muted-foreground" />
          </Button>
        }
      />
      <MenuContent>
        <MenuItem shortcut="E">
          <PencilSimple className="size-4.5" /> Rename
        </MenuItem>
        <MenuItem shortcut="D">
          <Copy className="size-4.5" /> Duplicate
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger>
            <FolderSimple className="size-4.5" /> Move to
          </MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>Drafts</MenuItem>
            <MenuItem>Client work</MenuItem>
            <MenuItem>Archive</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuItem disabled>
          <Archive className="size-4.5" /> Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive" shortcut="Del">
          <Trash className="size-4.5" /> Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export function WithCheckboxes() {
  const [columns, setColumns] = React.useState({ Customer: true, Total: true, Country: false });
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button variant="secondary">
            Columns <CaretDown weight="bold" className="size-3.5 text-muted-foreground" />
          </Button>
        }
      />
      <MenuContent>
        <MenuGroup>
          <MenuLabel>Show in table</MenuLabel>
          {Object.entries(columns).map(([name, shown]) => (
            <MenuCheckboxItem
              key={name}
              checked={shown}
              onCheckedChange={(next) => setColumns((now) => ({ ...now, [name]: next }))}
            >
              {name}
            </MenuCheckboxItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}

export function IconTrigger() {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="More actions">
            <DotsThree weight="bold" className="size-5" />
          </Button>
        }
      />
      <MenuContent align="end">
        <MenuItem>Open</MenuItem>
        <MenuItem>Copy link</MenuItem>
        <MenuItem variant="destructive">Remove</MenuItem>
      </MenuContent>
    </Menu>
  );
}
