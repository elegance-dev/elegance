import { Avatar } from "@/components/elegance/avatar";
import { Quote } from "@/components/elegance/quote";

export default function QuoteDemo() {
  return (
    <Quote
      variant="framed"
      className="max-w-120"
      source="Amara Obi"
      detail="Runs the pottery course at Kiln House"
      media={<Avatar name="Amara Obi" src="/demo/person-1.svg" size="lg" decorative />}
    >
      We used to answer the same five questions every week. Now people find the answers before they arrive, and we start
      on time.
    </Quote>
  );
}

export function InArticle() {
  return (
    <article className="grid w-full max-w-120 gap-4">
      <p>The council voted on Tuesday to keep the reading room open on Sundays through the spring.</p>
      <Quote source="Jonas Weber" detail="Head librarian, in a letter to the council">
        Sunday is the one day when whole families come. If we close it, we lose the readers we will have in ten years.
      </Quote>
      <p>The extra hours start on January 24. Volunteers will run the children’s corner.</p>
    </article>
  );
}

export function PulledOut() {
  return (
    <Quote variant="pull" className="max-w-120" source="Grace Mbeki" detail="Trail keeper">
      A path that nobody walks is gone in three summers.
    </Quote>
  );
}
