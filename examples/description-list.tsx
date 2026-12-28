import { Badge } from "@/components/elegance/badge";
import { Button } from "@/components/elegance/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/elegance/card";
import { CopyButton } from "@/components/elegance/copy-button";
import { DescriptionItem, DescriptionList } from "@/components/elegance/description-list";

const change = (what: string) => (
  <Button variant="ghost" size="sm" aria-label={`Change ${what}`}>
    Change
  </Button>
);

export default function DescriptionListDemo() {
  return (
    <DescriptionList framed className="max-w-120">
      <DescriptionItem label="Reference" action={<CopyButton size="sm" value="PRM-2207-14" label="Copy reference" />}>
        PRM-2207-14
      </DescriptionItem>
      <DescriptionItem label="Permit">Street market, one day</DescriptionItem>
      <DescriptionItem label="Status">
        <Badge variant="plain" tone="success" dot>
          Approved
        </Badge>
      </DescriptionItem>
      <DescriptionItem label="Date" action={change("date")}>
        Saturday, January 23, 2027
      </DescriptionItem>
      <DescriptionItem label="Location" action={change("place")}>
        Mill Square, between the fountain and the library steps
      </DescriptionItem>
    </DescriptionList>
  );
}

export function JoinedCells() {
  return (
    <DescriptionList layout="cells" framed className="max-w-140">
      <DescriptionItem label="Check in">Fri, Jan 15, from 3 PM</DescriptionItem>
      <DescriptionItem label="Check out">Mon, Jan 18, by 11 AM</DescriptionItem>
      <DescriptionItem label="Guests">2 adults, 1 child</DescriptionItem>
      <DescriptionItem label="Room">Garden double</DescriptionItem>
      <DescriptionItem label="Booked by">Grace Mbeki</DescriptionItem>
    </DescriptionList>
  );
}

export function Columns() {
  return (
    <Card className="w-full max-w-120">
      <CardHeader>
        <CardTitle>Field 12, winter wheat</CardTitle>
      </CardHeader>
      <CardContent>
        <DescriptionList layout="columns">
          <DescriptionItem label="Area">8.4 hectares</DescriptionItem>
          <DescriptionItem label="Sown">October 4, 2026</DescriptionItem>
          <DescriptionItem label="Soil">Clay loam</DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}

export function Summary() {
  return (
    <DescriptionList layout="summary" framed className="max-w-80">
      <DescriptionItem label="4 loaves of rye">$26.00</DescriptionItem>
      <DescriptionItem label="12 buns">$18.00</DescriptionItem>
      <DescriptionItem label="Delivery">Free</DescriptionItem>
      <DescriptionItem label="Total" total>
        $44.00
      </DescriptionItem>
    </DescriptionList>
  );
}
