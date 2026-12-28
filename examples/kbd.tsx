import { Kbd, KbdGroup } from "@/components/elegance/kbd";

export default function KbdDemo() {
  return (
    <p className="flex flex-wrap items-center gap-2">
      Press
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      to search, or <Kbd>Esc</Kbd> to close.
    </p>
  );
}
