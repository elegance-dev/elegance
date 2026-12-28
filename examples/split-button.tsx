import * as React from "react";
import { CalendarBlank, FilePdf, FloppyDisk } from "@phosphor-icons/react";
import {
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
} from "@/components/elegance/menu";
import { SplitButton } from "@/components/elegance/split-button";

export default function SplitButtonDemo() {
  const [status, setStatus] = React.useState<"idle" | "pending" | "done">("idle");
  const send = () => {
    setStatus("pending");
    setTimeout(() => setStatus("done"), 1200);
    setTimeout(() => setStatus("idle"), 2800);
  };
  return (
    <SplitButton
      status={status}
      onClick={send}
      menuLabel="More ways to send"
      menu={
        <>
          <MenuItem>
            <CalendarBlank className="size-4.5" /> Send Monday at 8 AM
          </MenuItem>
          <MenuItem>
            <FloppyDisk className="size-4.5" /> Save as draft
          </MenuItem>
          <MenuSeparator />
          <MenuItem>
            <FilePdf className="size-4.5" /> Download as PDF
          </MenuItem>
        </>
      }
    >
      Send newsletter
    </SplitButton>
  );
}

const papers = { A4: "Print on letter", A3: "Print on tabloid", label: "Print shelf labels" };
type Paper = keyof typeof papers;

export function WithChoice() {
  const [paper, setPaper] = React.useState<Paper>("A4");
  return (
    <SplitButton
      variant="secondary"
      menuLabel="Choose the paper"
      menu={
        <MenuGroup>
          <MenuLabel>The button prints on</MenuLabel>
          <MenuRadioGroup value={paper} onValueChange={(next: Paper) => setPaper(next)}>
            <MenuRadioItem value="A4">Letter paper</MenuRadioItem>
            <MenuRadioItem value="A3">Tabloid paper</MenuRadioItem>
            <MenuRadioItem value="label">Shelf labels</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
      }
    >
      {papers[paper]}
    </SplitButton>
  );
}
