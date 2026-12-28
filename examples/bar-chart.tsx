import { BarChart } from "@/components/elegance/bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";

const loaves = [
  { day: "Mon", shop: 182, orders: 96 },
  { day: "Tue", shop: 174, orders: 110 },
  { day: "Wed", shop: 196, orders: 104 },
  { day: "Thu", shop: 208, orders: 131 },
  { day: "Fri", shop: 264, orders: 158 },
  { day: "Sat", shop: 341, orders: 87 },
  { day: "Sun", shop: 225, orders: 42 },
];

export default function BarChartDemo() {
  return (
    <Card className="w-full max-w-160">
      <CardHeader>
        <CardTitle>Loaves sold</CardTitle>
        <CardDescription>January 11 to 17, 2027</CardDescription>
      </CardHeader>
      <CardContent>
        <BarChart
          label="Loaves sold by day, in the shop and as orders"
          data={loaves}
          x="day"
          series={[
            { key: "shop", label: "In the shop" },
            { key: "orders", label: "Orders" },
          ]}
        />
      </CardContent>
    </Card>
  );
}

const energy = [
  { month: "Jul", heating: 4, lighting: 31, equipment: 22 },
  { month: "Aug", heating: 4, lighting: 33, equipment: 24 },
  { month: "Sep", heating: 12, lighting: 36, equipment: 27 },
  { month: "Oct", heating: 38, lighting: 41, equipment: 28 },
  { month: "Nov", heating: 61, lighting: 45, equipment: 27 },
  { month: "Dec", heating: 78, lighting: 48, equipment: 25 },
];

export function Stacked() {
  return (
    <BarChart
      className="max-w-160"
      label="Energy used by the museum each month"
      data={energy}
      x="month"
      layout="stacked"
      series={[
        { key: "heating", label: "Heating" },
        { key: "lighting", label: "Lighting" },
        { key: "equipment", label: "Equipment" },
      ]}
      values
      format={(value) => `${value} MWh`}
    />
  );
}

export function LongNames() {
  return (
    <BarChart
      className="max-w-160"
      label="Why people came to the city office in December"
      data={[
        { reason: "Passport or identity card", visits: 1284 },
        { reason: "Moving to a new address", visits: 962 },
        { reason: "Parking permit", visits: 710 },
        { reason: "Birth or marriage certificate", visits: 438 },
        { reason: "Lost and found", visits: 96 },
      ]}
      x="reason"
      series={[{ key: "visits", label: "Visits" }]}
      horizontal
      values
    />
  );
}

export function AboveAndBelowZero() {
  return (
    <BarChart
      className="max-w-160"
      label="Change in club members by month in 2026"
      data={[12, 28, 19, -6, -14, -22, 0, 9, 46, 31, 8, -11].map((change, month) => ({
        month: new Date(2026, month, 1).toLocaleDateString("en-US", { month: "short" }),
        change,
      }))}
      x="month"
      series={[{ key: "change", label: "Change in members" }]}
      format={(value) => value.toLocaleString("en-US", { signDisplay: "exceptZero" })}
      height={200}
    />
  );
}
