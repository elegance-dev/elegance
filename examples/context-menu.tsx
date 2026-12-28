import * as React from "react";
import { ClipboardText, Copy, DotsThree, DownloadSimple, PencilSimple, Trash } from "@phosphor-icons/react";
import { Card } from "@/components/elegance/card";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/elegance/context-menu";
import { IconButton } from "@/components/elegance/icon-button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/elegance/menu";

const recordings = [
  { name: "Dawn chorus, pond", length: "12:40" },
  { name: "Night train", length: "3:05" },
  { name: "Rain on the glasshouse", length: "28:16" },
];

export default function ContextMenuDemo() {
  const [list, setList] = React.useState(recordings);
  return (
    <Card className="w-full max-w-100">
      {list.length === 0 && <p className="px-5 py-4 text-muted-foreground">No recordings</p>}
      <ul className="divide-y divide-divider">
        {list.map((recording) => {
          const rows = (
            <>
              <MenuItem>
                <PencilSimple className="size-4.5" /> Rename
              </MenuItem>
              <MenuItem onClick={() => setList((now) => [...now, { ...recording, name: `${recording.name}, copy` }])}>
                <Copy className="size-4.5" /> Duplicate
              </MenuItem>
              <MenuItem>
                <DownloadSimple className="size-4.5" /> Download
              </MenuItem>
              <MenuSeparator />
              <MenuItem
                variant="destructive"
                onClick={() => setList((now) => now.filter((entry) => entry !== recording))}
              >
                <Trash className="size-4.5" /> Delete
              </MenuItem>
            </>
          );
          return (
            <ContextMenu key={recording.name}>
              <ContextMenuTrigger
                render={<li />}
                className="flex items-center gap-3 py-1.5 ps-5 pe-1.5 first:rounded-t-[calc(var(--radius)+3px)] last:rounded-b-[calc(var(--radius)+3px)] data-popup-open:bg-accent"
              >
                <span className="min-w-0 flex-1 truncate">{recording.name}</span>
                <span className="text-sm text-muted-foreground tabular-nums">{recording.length}</span>
                <Menu>
                  <MenuTrigger
                    render={
                      <IconButton label={`Actions for ${recording.name}`}>
                        <DotsThree weight="bold" className="size-5" />
                      </IconButton>
                    }
                  />
                  <MenuContent align="end">{rows}</MenuContent>
                </Menu>
              </ContextMenuTrigger>
              <ContextMenuContent>{rows}</ContextMenuContent>
            </ContextMenu>
          );
        })}
      </ul>
    </Card>
  );
}

export function OnCanvas() {
  const [grid, setGrid] = React.useState(true);
  const [unit, setUnit] = React.useState("m");
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        role="group"
        aria-label="Garden plan"
        className="focus-ring grid h-52 w-full max-w-120 place-items-center rounded-xl border border-border bg-card text-muted-foreground"
        style={
          grid
            ? {
                backgroundImage:
                  "linear-gradient(var(--divider) 1px, transparent 1px), linear-gradient(90deg, var(--divider) 1px, transparent 1px)",
                backgroundPosition: "-1px -1px",
                backgroundSize: "24px 24px",
              }
            : undefined
        }
      >
        <span className="bg-card px-2">Right-click or press and hold</span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem>
          <ClipboardText className="size-4.5" /> Paste plants
        </MenuItem>
        <MenuSeparator />
        <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
          Show grid
        </MenuCheckboxItem>
        <MenuSub>
          <MenuSubTrigger>Measure in</MenuSubTrigger>
          <MenuSubContent>
            <MenuRadioGroup value={unit} onValueChange={setUnit}>
              <MenuRadioItem value="m">Meters</MenuRadioItem>
              <MenuRadioItem value="ft">Feet</MenuRadioItem>
            </MenuRadioGroup>
          </MenuSubContent>
        </MenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
