import * as React from "react";
import { FilePdf, Trash } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { Card } from "@/components/elegance/card";
import { ConfirmPopover } from "@/components/elegance/confirm-popover";
import { IconButton } from "@/components/elegance/icon-button";

const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function ConfirmPopoverDemo() {
  const [published, setPublished] = React.useState(true);
  return (
    <ConfirmPopover
      title={published ? "Take the menu offline?" : "Publish the menu?"}
      description={published ? "Guests see last week's menu until you publish again." : "Guests see it right away."}
      confirmLabel={published ? "Take offline" : "Publish"}
      onConfirm={() => wait().then(() => setPublished(!published))}
    >
      <Button variant="secondary">{published ? "Take offline" : "Publish menu"}</Button>
    </ConfirmPopover>
  );
}

const documents = ["Floor plan, second floor", "Fire safety report 2026", "Roof inspection"];

export function InList() {
  const [files, setFiles] = React.useState(documents);
  return (
    <Card className="w-full max-w-100">
      {files.length === 0 && <p className="px-5 py-4 text-muted-foreground">No documents</p>}
      <ul className="divide-y divide-divider">
        {files.map((file) => (
          <li key={file} className="flex items-center gap-2.5 py-1.5 ps-4 pe-1.5">
            <FilePdf className="size-4.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{file}</span>
            <ConfirmPopover
              align="end"
              title="Remove this document?"
              description={`"${file}" is deleted for the whole team.`}
              confirmLabel="Remove"
              destructive
              onConfirm={() => wait().then(() => setFiles((now) => now.filter((name) => name !== file)))}
            >
              <IconButton label={`Remove ${file}`}>
                <Trash className="size-4.5" />
              </IconButton>
            </ConfirmPopover>
          </li>
        ))}
      </ul>
    </Card>
  );
}
