import * as React from "react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Button } from "@/components/elegance/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/elegance/card";
import { LoadingOverlay, PageLoadingOverlay } from "@/components/elegance/loading-overlay";

const loaves = [
  { name: "Country sourdough", price: 6.4 },
  { name: "Seeded rye", price: 5.8 },
  { name: "Butter brioche", price: 7.2 },
];

export default function LoadingOverlayDemo() {
  const [rate, setRate] = React.useState(1);
  const [updating, setUpdating] = React.useState(false);
  const timer = React.useRef<number>(undefined);
  const update = () => {
    setUpdating(true);
    timer.current = window.setTimeout(() => {
      setRate((now) => now * 1.05);
      setUpdating(false);
    }, 2600);
  };
  const cancel = () => {
    clearTimeout(timer.current);
    setUpdating(false);
  };
  return (
    <LoadingOverlay
      active={updating}
      label="Updating prices"
      detail="In all 3 shops"
      onCancel={cancel}
      className="w-full max-w-90"
    >
      <Card>
        <CardHeader>
          <CardTitle>Bread prices</CardTitle>
          <CardDescription>The same in every shop</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-1.5">
            {loaves.map((loaf) => (
              <div key={loaf.name} className="flex justify-between gap-4">
                <dt>{loaf.name}</dt>
                <dd className="tabular-nums">${(loaf.price * rate).toFixed(2)}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
        <ActionBar>
          <ActionBarButton onClick={update}>Raise all by 5%</ActionBarButton>
        </ActionBar>
      </Card>
    </LoadingOverlay>
  );
}

const photos = 24;

export function WholePage() {
  const [done, setDone] = React.useState<number>();
  React.useEffect(() => {
    if (done === undefined) return;
    const next = window.setTimeout(() => setDone(done < photos ? done + 1 : undefined), 120);
    return () => clearTimeout(next);
  }, [done]);
  return (
    <>
      <Button variant="secondary" onClick={() => setDone(0)}>
        Move {photos} photos
      </Button>
      <PageLoadingOverlay
        active={done !== undefined}
        label="Moving photos"
        detail={`${done ?? photos} of ${photos}`}
        onCancel={() => setDone(undefined)}
      />
    </>
  );
}
