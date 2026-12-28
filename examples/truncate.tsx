import { FileText } from "@phosphor-icons/react";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia } from "@/components/elegance/item";
import { Truncate } from "@/components/elegance/truncate";

const files = [
  { name: "Floor plan, north wing, revised after the visit on January 12.pdf", size: "2.4 MB" },
  { name: "Lighting schedule for the textile gallery and stairwell, final.xlsx", size: "310 KB" },
  { name: "Labels.docx", size: "48 KB" },
];

export default function TruncateDemo() {
  return (
    <ItemGroup className="max-w-90" aria-label="Exhibition files">
      {files.map((file) => (
        <Item key={file.name}>
          <ItemMedia>
            <FileText />
          </ItemMedia>
          <ItemContent className="flex">
            <Truncate keepEnd={12}>{file.name}</Truncate>
          </ItemContent>
          <ItemActions className="text-sm text-muted-foreground tabular-nums">{file.size}</ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

export function AtTheEnd() {
  return (
    <p className="flex w-full max-w-72">
      <Truncate>Restoration of the painted ceiling above the main staircase</Truncate>
    </p>
  );
}
