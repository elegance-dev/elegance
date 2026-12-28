import * as React from "react";
import { Calendar } from "@/components/elegance/calendar";
import { Card } from "@/components/elegance/card";

const today = new Date(2027, 0, 13);
const soldOut = [16, 23, 24];

export default function CalendarDemo() {
  return (
    <Card className="w-fit p-3">
      <Calendar
        defaultValue={new Date(2027, 0, 20)}
        today={today}
        min={today}
        unavailable={(day) => {
          if (day.getDay() === 1) return "The museum is closed on Mondays";
          return day.getMonth() === 0 && soldOut.includes(day.getDate()) && "Sold out";
        }}
      />
    </Card>
  );
}

export function TwoMonths() {
  return (
    <Card className="w-full max-w-160 p-4">
      <Calendar
        mode="range"
        months={2}
        defaultValue={{ from: new Date(2027, 0, 22), to: new Date(2027, 1, 4) }}
        today={today}
        min={today}
      />
    </Card>
  );
}

const rates = [118, 96, 96, 96, 104, 142, 156];

export function NightlyPrices() {
  return (
    <Card className="w-full max-w-100 p-3">
      <Calendar
        className="w-full"
        defaultValue={new Date(2027, 0, 26)}
        today={today}
        min={today}
        details={(day) => (day < today ? undefined : { text: `$${rates[day.getDay()]}` })}
      />
    </Card>
  );
}

const rides = [15, 17, 22, 24, 29, 31];

export function SeveralDays() {
  const [days, setDays] = React.useState([new Date(2027, 0, 15), new Date(2027, 0, 16), new Date(2027, 0, 24)]);
  return (
    <Card className="w-fit">
      <div className="p-3">
        <Calendar
          mode="multiple"
          value={days}
          onValueChange={setDays}
          today={today}
          weekStart={1}
          details={(day) =>
            day.getMonth() === 0 && rides.includes(day.getDate())
              ? { dot: true, label: "Group ride at 8:00" }
              : undefined
          }
        />
      </div>
      <p className="border-t border-divider px-4 py-2.5 text-sm text-muted-foreground">
        You ride on {days.length} {days.length === 1 ? "day" : "days"}
      </p>
    </Card>
  );
}
