import * as React from "react";
import { PushPin, SpeakerHigh, SpeakerSlash, Subtitles } from "@phosphor-icons/react";
import { Toggle } from "@/components/elegance/toggle";

export default function ToggleDemo() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Toggle pressed={open} onPressedChange={setOpen}>
        Open now
      </Toggle>
      <p className="text-muted-foreground">{open ? "3 bakeries nearby" : "11 bakeries nearby"}</p>
    </div>
  );
}

export function IconOnly() {
  const [muted, setMuted] = React.useState(false);
  const [pinned, setPinned] = React.useState(true);
  return (
    <div className="flex items-center gap-2">
      <Toggle label="Mute" pressed={muted} onPressedChange={setMuted}>
        {muted ? <SpeakerSlash /> : <SpeakerHigh />}
      </Toggle>
      <Toggle label="Keep on top" pressed={pinned} onPressedChange={setPinned}>
        <PushPin weight={pinned ? "fill" : "regular"} />
      </Toggle>
    </div>
  );
}

export function Small() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle size="sm" defaultPressed>
        <Subtitles /> Subtitles
      </Toggle>
      <Toggle size="sm">Repeat</Toggle>
      <Toggle size="sm" disabled>
        Offline
      </Toggle>
    </div>
  );
}
