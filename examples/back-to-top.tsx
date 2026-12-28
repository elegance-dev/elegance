import * as React from "react";
import { BackToTop } from "@/components/elegance/back-to-top";

const program = [
  { day: "Friday, January 22", talks: ["Doors open", "Letters from the ice", "Late reading by candlelight"] },
  {
    day: "Saturday, January 23",
    talks: ["Maps that lie", "Writing for the stage", "Poems in two languages", "Open mic"],
  },
  { day: "Sunday, January 24", talks: ["Breakfast with the editors", "The long sentence", "Prizes and farewell"] },
];

export default function BackToTopDemo() {
  const list = React.useRef<HTMLDivElement>(null);
  return (
    <div className="relative w-full max-w-110 rounded-xl border border-border bg-card">
      <div
        ref={list}
        tabIndex={0}
        role="region"
        aria-label="Festival program"
        className="scroll-thin focus-ring h-72 overflow-y-auto rounded-xl px-5 py-4"
      >
        {program.map(({ day, talks }) => (
          <section key={day} className="mb-6 last:mb-0">
            <h3 className="font-semibold">{day}</h3>
            <ul className="mt-1 divide-y divide-divider">
              {talks.map((talk) => (
                <li key={talk} className="py-2.5 text-muted-foreground">
                  {talk}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <BackToTop target={list} after={120} />
    </div>
  );
}
