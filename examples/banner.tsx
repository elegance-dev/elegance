import * as React from "react";
import { ActionBarButton } from "@/components/elegance/action-bar";
import { Banner } from "@/components/elegance/banner";
import { Image } from "@/components/elegance/image";
import { Link } from "@/components/elegance/link";
import { Spinner } from "@/components/elegance/spinner";

export default function BannerDemo() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="min-h-dvh">
      {open && (
        <Banner aria-label="Announcement" align="center" onClose={() => setOpen(false)}>
          The museum is closed on Monday, January 18. <Link href="#hours">See all opening hours</Link>
        </Banner>
      )}
      <div className="mx-auto grid max-w-180 gap-6 px-5 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Museum of the Coast</h1>
        <Image src="/demo/coast.svg" alt="A bay with low hills" ratio={3 / 2} />
      </div>
    </div>
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function ServiceProblem() {
  const [state, setState] = React.useState<"down" | "checking" | "up">("down");
  const check = async () => {
    setState("checking");
    try {
      await wait(1400);
      setState("up");
    } catch {
      setState("down");
    }
  };
  return state === "up" ? (
    <Banner aria-label="Service status" tone="success" onClose={() => setState("down")}>
      Card payments work again. 3 waiting payments were sent.
    </Banner>
  ) : (
    <Banner
      aria-label="Service status"
      tone="destructive"
      action={
        <ActionBarButton onClick={check} disabled={state === "checking"} focusableWhenDisabled>
          {state === "checking" && <Spinner />} Check again
        </ActionBarButton>
      }
    >
      Card payments have been down since 9:12 AM. Take cash or send an invoice for now.
    </Banner>
  );
}

export function Maintenance() {
  return (
    <Banner aria-label="Planned maintenance" tone="warning">
      The booking system is read-only on Sunday, January 24, from 2 to 4 AM.
    </Banner>
  );
}
