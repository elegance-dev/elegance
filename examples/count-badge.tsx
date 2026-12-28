import * as React from "react";
import { Bell, ChatCircle, Tray } from "@phosphor-icons/react";
import { Avatar } from "@/components/elegance/avatar";
import { CountBadge } from "@/components/elegance/count-badge";
import { IconButton } from "@/components/elegance/icon-button";

export default function CountBadgeDemo() {
  const [unread, setUnread] = React.useState(3);
  return (
    <div className="flex items-center gap-7 [--surface:var(--background)]">
      <CountBadge count={unread} label={`${unread} unread messages`}>
        <IconButton label="Messages" variant="secondary" onClick={() => setUnread(0)}>
          <ChatCircle className="size-4.5" />
        </IconButton>
      </CountBadge>
      <CountBadge count={128} label="128 requests to review" tone="destructive">
        <IconButton label="Requests" variant="secondary">
          <Tray className="size-4.5" />
        </IconButton>
      </CountBadge>
      <CountBadge label="New updates">
        <IconButton label="Updates" variant="secondary">
          <Bell className="size-4.5" />
        </IconButton>
      </CountBadge>
    </div>
  );
}

export function OnAvatars() {
  return (
    <div className="flex items-center gap-7 [--surface:var(--background)]">
      <CountBadge label="Online" tone="success">
        <Avatar name="Amara Obi" src="/demo/person-1.svg" size="lg" />
      </CountBadge>
      <CountBadge label="Away" tone="warning">
        <Avatar name="Rafael Costa" size="lg" />
      </CountBadge>
      <CountBadge count={2} label="2 new notes">
        <Avatar name="Mei Tanaka" src="/demo/person-3.svg" size="lg" />
      </CountBadge>
    </div>
  );
}

export function InHeader() {
  return (
    <header className="flex w-full max-w-120 items-center gap-1 rounded-xl border border-border bg-card py-2 ps-5 pe-3">
      <p className="me-auto font-semibold">Harbor Clinic</p>
      <CountBadge inset count={12} label="12 unread messages">
        <IconButton label="Messages">
          <ChatCircle className="size-5" />
        </IconButton>
      </CountBadge>
      <CountBadge inset label="New test results">
        <IconButton label="Updates">
          <Bell className="size-5" />
        </IconButton>
      </CountBadge>
    </header>
  );
}
