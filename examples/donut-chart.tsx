import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { DonutChart } from "@/components/elegance/donut-chart";

export default function DonutChartDemo() {
  return (
    <Card className="w-full max-w-130">
      <CardHeader>
        <CardTitle>Where bookings came from</CardTitle>
        <CardDescription>December 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <DonutChart
          label="Hotel bookings in December by where they were made"
          totalLabel="Bookings"
          data={[
            { label: "Own website", value: 412 },
            { label: "Travel agencies", value: 268 },
            { label: "Phone", value: 121 },
            { label: "Returning groups", value: 74 },
            { label: "Walk-ins", value: 39 },
          ]}
        />
      </CardContent>
    </Card>
  );
}

export function Pie() {
  return (
    <DonutChart
      className="max-w-130"
      label="How the charity spent its money in 2026"
      totalLabel="Spent"
      pie
      format={(value) =>
        value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
      }
      data={[
        { label: "Meals", value: 184000 },
        { label: "Shelter", value: 126500 },
        { label: "Advice and training", value: 71200 },
        { label: "Fundraising", value: 28400 },
        { label: "Administration", value: 23900 },
      ]}
    />
  );
}
