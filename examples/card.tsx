import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Badge } from "@/components/elegance/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardGrid,
  CardHeader,
  CardTitle,
} from "@/components/elegance/card";

export default function CardDemo() {
  return (
    <Card className="w-full max-w-96">
      <CardHeader>
        <CardTitle>Studio plan</CardTitle>
        <CardDescription>Renews on January 14, 2027</CardDescription>
        <CardAction>
          <Badge tone="success" variant="plain" dot>
            Active
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tracking-tight">
          $29 <span className="text-sm font-normal tracking-normal text-muted-foreground">a month</span>
        </p>
      </CardContent>
      <ActionBar>
        <ActionBarButton variant="quiet">Cancel plan</ActionBarButton>
        <ActionBarButton>Change plan</ActionBarButton>
      </ActionBar>
    </Card>
  );
}

const figures = [
  { label: "Orders", value: "148" },
  { label: "Average order", value: "$64.20" },
  { label: "Refunds", value: "3" },
];

export function JoinedCells() {
  return (
    <CardGrid className="w-full max-w-140">
      {figures.map((figure) => (
        <div key={figure.label}>
          <p className="text-sm text-muted-foreground">{figure.label}</p>
          <p className="text-2xl font-semibold tracking-tight">{figure.value}</p>
        </div>
      ))}
    </CardGrid>
  );
}
