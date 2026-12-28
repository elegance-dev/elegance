import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { LineChart } from "@/components/elegance/line-chart";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const visits = [4200, 4800, 5100, 4900, 6100, 6800, 7200, 6900, 8100, 8800, 9600, 10400];
const signups = [310, 360, 420, 390, 520, 610, 640, 600, 760, 820, 930, 1010];
const data = months.map((month, index) => ({ month, visits: visits[index], signups: signups[index] * 4 }));

export default function LineChartDemo() {
  return (
    <Card className="w-full max-w-160">
      <CardHeader>
        <CardTitle>Visits and trials</CardTitle>
        <CardDescription>By month, 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <LineChart
          label="Visits and trials by month in 2026"
          data={data}
          x="month"
          series={[
            { key: "visits", label: "Visits" },
            { key: "signups", label: "Trials" },
          ]}
        />
      </CardContent>
    </Card>
  );
}

const readings = [-6, -8, -5, -1, 3, 6, null, null, 2, null, -3, -4];

export function GapsAndBelowZero() {
  return (
    <LineChart
      className="w-full max-w-160"
      label="Temperature at the hut on January 14, in degrees"
      data={readings.map((degrees, index) => ({ time: `${String(index * 2).padStart(2, "0")}:00`, degrees }))}
      x="time"
      series={[{ key: "degrees", label: "Temperature" }]}
      format={(value) => `${value}°`}
      area
    />
  );
}

export function Area() {
  return (
    <LineChart
      className="w-full max-w-160"
      label="Visits by month in 2026"
      data={data}
      x="month"
      series={[{ key: "visits", label: "Visits" }]}
      area
    />
  );
}
