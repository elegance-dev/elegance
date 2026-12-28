import { Avatar } from "@/components/elegance/avatar";
import { Badge } from "@/components/elegance/badge";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/elegance/hover-card";

export default function HoverCardDemo() {
  return (
    <p className="max-w-100 text-pretty">
      Room 4 is ready for the afternoon clinic. Ask{" "}
      <HoverCard>
        <HoverCardTrigger href="#amara-osei">Amara Osei</HoverCardTrigger>
        <HoverCardContent>
          <div className="flex items-center gap-3">
            <Avatar name="Amara Osei" src="/demo/person-4.svg" size="lg" decorative />
            <div className="min-w-0">
              <p className="font-semibold">Amara Osei</p>
              <p className="text-sm text-muted-foreground">Head nurse, second floor</p>
            </div>
          </div>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-divider pt-3 text-sm">
            <dt className="text-muted-foreground">On shift</dt>
            <dd>Until 6 PM</dd>
            <dt className="text-muted-foreground">Extension</dt>
            <dd className="tabular-nums">2140</dd>
          </dl>
        </HoverCardContent>
      </HoverCard>{" "}
      for the key to the supply cabinet.
    </p>
  );
}

export function LinkWithPicture() {
  return (
    <p className="max-w-100 text-pretty">
      The night ferry is back after nine years, as we reported in{" "}
      <HoverCard>
        <HoverCardTrigger href="#harbor-opens-again">The harbor opens again</HoverCardTrigger>
        <HoverCardContent className="p-0">
          <img src="/demo/harbor.svg" alt="" className="aspect-[2/1] w-full object-cover" />
          <div className="border-t border-divider px-4 py-3">
            <p className="font-semibold text-balance">The harbor opens again</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Mateo Lindqvist, January 11, 2027</p>
          </div>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}

export function RecordInList() {
  return (
    <div className="flex w-full max-w-100 items-baseline justify-between gap-4 rounded-xl border border-border bg-card px-5 py-3.5">
      <span>
        Repair{" "}
        <HoverCard>
          <HoverCardTrigger href="#r-318">R-318</HoverCardTrigger>
          <HoverCardContent className="grid gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">Cargo bike, front brake</p>
              <Badge variant="plain" tone="warning" dot className="text-sm">
                Waiting for parts
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Brought in by Lena Fischer on January 7. Parts arrive Monday.
            </p>
          </HoverCardContent>
        </HoverCard>
      </span>
      <span className="text-sm text-muted-foreground tabular-nums">$86.00</span>
    </div>
  );
}
