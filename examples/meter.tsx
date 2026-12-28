import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { Meter, type MeterLevel } from "@/components/elegance/meter";

export default function MeterDemo() {
  return (
    <Card className="w-full max-w-100">
      <CardHeader>
        <CardTitle>What the choir has used</CardTitle>
        <CardDescription>Small plan, starts again on February 1</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <Meter label="Members" value={64} max={150} />
        <Meter label="Recordings" value={8.6} max={10} format={{ style: "unit", unit: "gigabyte" }} />
        <Meter label="Text messages" value={500} max={500} note="Reminders go out by email until then." />
      </CardContent>
      <ActionBar>
        <ActionBarButton>See larger plans</ActionBarButton>
      </ActionBar>
    </Card>
  );
}

const water: MeterLevel[] = [
  { from: 0, tone: "destructive", text: "Refill today" },
  { from: 0.15, tone: "warning", text: "Low" },
  { from: 0.35 },
];

const tanks = [
  { name: "North field", liters: 3900 },
  { name: "Orchard", liters: 1300 },
  { name: "Greenhouse", liters: 420 },
];

export function LowIsBad() {
  return (
    <div className="grid w-full max-w-80 gap-5">
      {tanks.map((tank) => (
        <Meter
          key={tank.name}
          label={tank.name}
          value={tank.liters}
          max={5000}
          format={{ style: "unit", unit: "liter" }}
          valueText={`${tank.liters.toLocaleString("en-US")} liters`}
          levels={water}
        />
      ))}
    </div>
  );
}
