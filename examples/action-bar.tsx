import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Card, CardContent } from "@/components/elegance/card";

export default function ActionBarDemo() {
  return (
    <Card className="w-full max-w-90">
      <CardContent>
        <p className="font-semibold">Send 24 invoices?</p>
        <p className="text-sm text-muted-foreground">Customers get them by email right away.</p>
      </CardContent>
      <ActionBar>
        <ActionBarButton variant="quiet">Not now</ActionBarButton>
        <ActionBarButton variant="primary">Send invoices</ActionBarButton>
      </ActionBar>
    </Card>
  );
}

export function Destructive() {
  return (
    <Card className="w-full max-w-90">
      <CardContent>
        <p className="font-semibold">Archived project</p>
        <p className="text-sm text-muted-foreground">Nobody has opened it since March.</p>
      </CardContent>
      <ActionBar>
        <ActionBarButton>Restore</ActionBarButton>
        <ActionBarButton variant="destructive">Delete for good</ActionBarButton>
      </ActionBar>
    </Card>
  );
}
