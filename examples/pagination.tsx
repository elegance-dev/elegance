import { useState } from "react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { LoadMore, Pagination, PaginationBar } from "@/components/elegance/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/elegance/table";

export default function PaginationDemo() {
  const [page, setPage] = useState(3);
  return <Pagination page={page} count={24} onPageChange={setPage} className="justify-center" />;
}

export function Compact() {
  const [page, setPage] = useState(1);
  return <Pagination compact page={page} count={12} onPageChange={setPage} className="justify-center" />;
}

const surnames = ["Adeyemi", "Berg", "Castillo", "Duarte", "Eriksen", "Farah", "Gupta", "Hoang", "Ito", "Jansen"];
const members = Array.from({ length: 1204 }, (_, index) => ({
  number: 4001 + index,
  name: `${"ABDEJKLMNRST"[index % 12]}. ${surnames[(index * 7) % surnames.length]}`,
  since: 2015 + (index % 12),
}));

export function UnderTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const rows = members.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div className="w-full rounded-xl border border-border bg-card">
      <Table aria-label="Gym members">
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="text-right">Since</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((member) => (
            <TableRow key={member.number}>
              <TableCell className="font-semibold">{member.number}</TableCell>
              <TableCell>{member.name}</TableCell>
              <TableCell className="text-right">{member.since}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <PaginationBar
        className="border-t border-divider py-3 ps-5 pe-3"
        noun="members"
        page={page}
        total={members.length}
        pageSize={pageSize}
        pageSizes={[5, 10, 25]}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(Math.floor(((page - 1) * pageSize) / next) + 1);
        }}
      />
    </div>
  );
}

const stories = [
  ["Night trains return to the coast", "Two new lines from March"],
  ["The bakery that opens at midnight", "A shift with Tomas Ferreira"],
  ["A library without a single chair", "Readers bring their own"],
  ["Why the river turned green", "Three answers from the lab"],
  ["Winter market moves to the harbor", "Open until January 31"],
  ["The last film lab in town", "Still busy on Mondays"],
  ["Choir of eighty looks for a bass", "Auditions this week"],
];

export function MoreOnDemand() {
  const [shown, setShown] = useState(3);
  const load = async () => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    setShown((now) => Math.min(stories.length, now + 3));
  };
  return (
    <div className="grid w-full max-w-120 gap-5">
      <ItemGroup>
        {stories.slice(0, shown).map(([title, note], index) => (
          <Item key={title}>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>{note}</ItemDescription>
            </ItemContent>
            <ItemActions className="text-sm text-muted-foreground tabular-nums">{14 - index} January</ItemActions>
          </Item>
        ))}
      </ItemGroup>
      <LoadMore shown={shown} total={stories.length} step={3} noun="stories" onLoad={load} />
    </div>
  );
}
