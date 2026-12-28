import { SkipLink } from "@/components/elegance/skip-link";

const links = ["News", "Sports", "Culture", "Opinion", "Weather"];

export default function SkipLinkDemo() {
  return (
    <div className="relative w-full max-w-140 rounded-xl border border-border bg-card contain-layout">
      <SkipLink href="#story">Skip to the story</SkipLink>
      <header className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-divider px-5 py-4">
        <p className="text-lg font-semibold">The Harbor Post</p>
        <nav aria-label="Sections" className="flex flex-wrap gap-x-4 gap-y-1">
          {links.map((link) => (
            <a key={link} href="#section" className="focus-ring rounded-sm text-muted-foreground hover:text-foreground">
              {link}
            </a>
          ))}
        </nav>
      </header>
      <article id="story" className="grid gap-2 px-5 py-5 outline-none">
        <h3 className="text-lg font-semibold text-balance">Night trains return to the coast</h3>
        <p className="text-pretty text-muted-foreground">
          Two new lines start in March. Click here and press Shift and Tab until the link shows in the corner, then
          press Enter to come back past the sections in one step.
        </p>
        <a href="#timetable" className="focus-ring justify-self-start rounded-sm font-semibold text-link link-line">
          See the schedule
        </a>
      </article>
    </div>
  );
}
