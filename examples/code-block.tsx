import { CodeBlock } from "@/components/elegance/code-block";

const card = `import { formatHours, isOpen } from "@/lib/hours";

type Props = { museum: Museum; now: Date };

export function OpeningCard({ museum, now }: Props) {
  // Groups book ahead, so they see other hours.
  const hours = museum.groupsOnly ? museum.groupHours : museum.hours;
  const open = isOpen(hours, now);

  return (
    <section aria-labelledby="hours">
      <h2 id="hours">{museum.name}</h2>
      <p>{open ? "Open now" : \`Opens at \${formatHours(hours, now)}\`}</p>
    </section>
  );
}
`;

export default function CodeBlockDemo() {
  return (
    <CodeBlock title="opening-card.tsx" language="tsx" lineNumbers marked="6-8" code={card} className="max-w-160" />
  );
}

export function OneLine() {
  return (
    <CodeBlock
      aria-label="Request the timetable"
      language="bash"
      code={'curl "https://api.elmwood.example/timetable?week=3" -H "Authorization: Bearer $TOKEN"'}
      className="max-w-120"
    />
  );
}

const order = `{
  "order": 20418,
  "placed": "2027-01-14T08:12:00Z",
  "customer": { "name": "Ines Moreau", "member": true },
  "lines": [
    { "item": "Rye loaf", "count": 2, "price": 5.4 },
    { "item": "Almond croissant", "count": 4, "price": 3.2 },
    { "item": "Seeded roll", "count": 12, "price": 0.9 }
  ],
  "pickup": {
    "shop": "Canal Street",
    "from": "2027-01-15T07:00:00Z",
    "until": "2027-01-15T09:30:00Z"
  },
  "paid": true,
  "note": null
}`;

export function LongAnswer() {
  return <CodeBlock title="Response" language="json" visibleLines={8} code={order} className="max-w-140" />;
}
