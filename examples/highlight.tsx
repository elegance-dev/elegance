import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { findMatches, Highlight } from "@/components/elegance/highlight";
import { InputGroup, InputGroupIcon, InputGroupInput } from "@/components/elegance/input-group";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/elegance/item";

const courses = [
  { name: "Bread and pastry for beginners", note: "Six Saturdays, with José Ferreira" },
  { name: "Café drawing", note: "Bring a sketchbook, coffee is included" },
  { name: "Garden planning", note: "Beds, paths and what to sow in January" },
  { name: "Watercolor landscapes", note: "Three evenings, all paper provided" },
];

export default function HighlightDemo() {
  const [query, setQuery] = React.useState("cafe jan");
  const words = query.split(/\s+/).filter(Boolean);
  const found = courses.filter(
    ({ name, note }) =>
      words.length === 0 || words.some((word) => findMatches(`${name} ${note}`, word).some((part) => part.match)),
  );
  return (
    <div className="grid w-full max-w-110 gap-3">
      <InputGroup>
        <InputGroupIcon>
          <MagnifyingGlass />
        </InputGroupIcon>
        <InputGroupInput aria-label="Search courses" value={query} onChange={(event) => setQuery(event.target.value)} />
      </InputGroup>
      <p role="status" className="text-sm text-muted-foreground">
        {found.length === 1 ? "1 course" : `${found.length} courses`}
      </p>
      {found.length > 0 && (
        <ItemGroup aria-label="Courses">
          {found.map((course) => (
            <Item key={course.name}>
              <ItemContent>
                <ItemTitle>
                  <Highlight match={query}>{course.name}</Highlight>
                </ItemTitle>
                <ItemDescription>
                  <Highlight match={query}>{course.note}</Highlight>
                </ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  );
}
