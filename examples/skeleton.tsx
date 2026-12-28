import * as React from "react";
import { Avatar } from "@/components/elegance/avatar";
import { Button } from "@/components/elegance/button";
import { Image } from "@/components/elegance/image";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/elegance/item";
import { Skeleton, SkeletonGroup, SkeletonRows, SkeletonText } from "@/components/elegance/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/elegance/table";

const trainers = [
  { name: "Oluwaseun Ade", note: "Climbing, beginners and children", src: "/demo/person-2.svg" },
  { name: "Marit Solheim", note: "Yoga and back care", src: "/demo/person-3.svg" },
  { name: "Diego Fuentes", note: "Rowing, on Saturdays", src: "/demo/person-5.svg" },
];

export default function SkeletonDemo() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div className="grid w-full max-w-100 gap-4">
      {loading ? (
        <SkeletonGroup label="Loading trainers">
          <ItemGroup role="none">
            {trainers.map((trainer) => (
              <Item key={trainer.name}>
                <ItemMedia>
                  <Skeleton className="size-10 rounded-[10px]" />
                </ItemMedia>
                <ItemContent>
                  <SkeletonText className="w-2/5" />
                  <SkeletonText className="w-4/5 text-sm" />
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </SkeletonGroup>
      ) : (
        <ItemGroup aria-label="Trainers">
          {trainers.map((trainer) => (
            <Item key={trainer.name}>
              <ItemMedia>
                <Avatar name={trainer.name} src={trainer.src} size="lg" decorative />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{trainer.name}</ItemTitle>
                <ItemDescription>{trainer.note}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
      <Button variant="secondary" className="w-fit" onClick={() => setLoading(!loading)}>
        {loading ? "Show the trainers" : "Show the skeleton"}
      </Button>
    </div>
  );
}

export function TableRows() {
  return (
    <Table aria-label="Deliveries" aria-busy framed>
      <TableHeader>
        <TableRow>
          <TableHead>Delivery</TableHead>
          <TableHead>Farm</TableHead>
          <TableHead>Arrives</TableHead>
          <TableHead className="text-right">Crates</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-semibold">D-118</TableCell>
          <TableCell>Aldergrove Orchard</TableCell>
          <TableCell>January 14</TableCell>
          <TableCell className="text-right">32</TableCell>
        </TableRow>
        <SkeletonRows rows={3} columns={["w-12", "w-36", "w-20", "ms-auto w-6"]} label="Loading deliveries" />
      </TableBody>
    </Table>
  );
}

export function Article() {
  return (
    <div className="grid w-full max-w-160 gap-6 sm:grid-cols-2">
      <SkeletonGroup label="Loading the article">
        <Skeleton className="aspect-3/2 h-auto rounded-xl" />
        <SkeletonText className="mt-3 w-3/4 text-lg" />
        <SkeletonText lines={3} className="mt-1" />
      </SkeletonGroup>
      <article>
        <Image src="/demo/harbor.svg" alt="Boats in a small harbor" ratio={3 / 2} />
        <h3 className="mt-3 text-lg font-semibold">The harbor opens early</h3>
        <p className="mt-1 text-pretty text-muted-foreground">
          From January 11 the fish market starts at five. The ferry follows two weeks later, when the new pier is ready.
        </p>
      </article>
    </div>
  );
}
