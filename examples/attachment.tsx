import * as React from "react";
import { DotsThree } from "@phosphor-icons/react";
import { Attachment, AttachmentGroup } from "@/components/elegance/attachment";
import { IconButton } from "@/components/elegance/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/elegance/menu";

export default function AttachmentDemo() {
  const [retried, setRetried] = React.useState(false);
  return (
    <AttachmentGroup aria-label="Files for the referral" className="max-w-120">
      <Attachment
        name="Referral letter, Dr. Haddad.pdf"
        size={248_000}
        href="#referral"
        actions={
          <Menu>
            <MenuTrigger
              render={
                <IconButton label="More for the referral letter" size="sm">
                  <DotsThree weight="bold" className="size-4.5" />
                </IconButton>
              }
            />
            <MenuContent align="end">
              <MenuItem>Rename</MenuItem>
              <MenuItem>Send to the patient</MenuItem>
              <MenuItem variant="destructive">Move to trash</MenuItem>
            </MenuContent>
          </Menu>
        }
      />
      <Attachment
        name="Entrance after the repair.jpg"
        size={3_100_000}
        preview="/demo/house.svg"
        downloadHref="/demo/house.svg"
      />
      <Attachment
        name="Blood test results from the laboratory, January 11, 2027.xlsx"
        size={1_860_000}
        status="uploading"
        progress={0.62}
        onRemove={() => undefined}
      />
      <Attachment
        name="Scan of the left knee.zip"
        size={184_000_000}
        status={retried ? "uploading" : "failed"}
        error="The connection dropped at 40 MB."
        onRetry={() => setRetried(true)}
        onRemove={() => setRetried(false)}
      />
    </AttachmentGroup>
  );
}

const photos = [
  { name: "Stage left.jpg", size: 2_400_000, src: "/demo/stage.svg" },
  { name: "Rehearsal room.jpg", size: 1_900_000, src: "/demo/studio.svg" },
];

export function Tiles() {
  const [shown, setShown] = React.useState(photos);
  return (
    <AttachmentGroup layout="tiles" aria-label="Files for the program" className="max-w-130">
      {shown.map((photo) => (
        <Attachment
          key={photo.name}
          name={photo.name}
          size={photo.size}
          preview={photo.src}
          onOpen={() => undefined}
          onRemove={() => setShown((now) => now.filter((other) => other !== photo))}
        />
      ))}
      <Attachment
        name="Poster, final version.png"
        size={5_200_000}
        preview="/demo/city.svg"
        status="uploading"
        progress={0.35}
        onRemove={() => undefined}
      />
      <Attachment name="Program text.docx" size={42_000} downloadHref="/demo/book.svg" />
      <Attachment
        name="Second act.wav"
        size={96_000_000}
        status="failed"
        error="Larger than 50 MB"
        onRemove={() => undefined}
      />
    </AttachmentGroup>
  );
}

export function Alone() {
  return <Attachment name="House rules.pdf" size={96_000} href="#rules" className="max-w-80" />;
}
