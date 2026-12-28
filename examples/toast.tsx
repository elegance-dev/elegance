import * as React from "react";
import { Archive } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { IconButton } from "@/components/elegance/icon-button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { toast, Toaster } from "@/components/elegance/toast";

const orders = [
  { id: "2041", customer: "Ada Moreno", note: "3 loaves, picked up on Friday" },
  { id: "2040", customer: "Jon Bell", note: "1 cake, delivered on Saturday" },
  { id: "2039", customer: "Priya Nair", note: "24 rolls, picked up today" },
];

export default function ToastDemo() {
  const [archived, setArchived] = React.useState<string[]>([]);
  const archive = (id: string) => {
    setArchived((now) => [...now, id]);
    toast({
      title: `Order ${id} archived`,
      action: { label: "Undo", onClick: () => setArchived((now) => now.filter((other) => other !== id)) },
    });
  };
  return (
    <div className="w-full max-w-110">
      <ItemGroup aria-label="Orders">
        {orders
          .filter((order) => !archived.includes(order.id))
          .map((order) => (
            <Item key={order.id}>
              <ItemContent>
                <ItemTitle>{order.customer}</ItemTitle>
                <ItemDescription>{order.note}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <IconButton label={`Archive order ${order.id}`} onClick={() => archive(order.id)}>
                  <Archive className="size-4.5" />
                </IconButton>
              </ItemActions>
            </Item>
          ))}
      </ItemGroup>
      <Toaster />
    </div>
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function RunningTask() {
  const send = () => {
    toast.promise(wait(1800), {
      loading: { title: "Sending the newsletter", description: "To 1,204 members" },
      success: { title: "The newsletter is sent", description: "1,204 members got it." },
      error: "The newsletter was not sent",
    });
  };
  const print = () => {
    const job = wait(1400).then(() => Promise.reject(new Error("The printer in the office is out of paper.")));
    toast.promise(job, {
      loading: "Printing 12 name tags",
      success: "12 name tags printed",
      error: (reason) => ({
        title: "The name tags were not printed",
        description: reason instanceof Error ? reason.message : undefined,
        action: { label: "Try again", onClick: print },
      }),
    });
  };
  return (
    <div className="flex flex-wrap gap-2.5">
      <Button variant="secondary" onClick={send}>
        Send newsletter
      </Button>
      <Button variant="secondary" onClick={print}>
        Print name tags
      </Button>
      <Toaster />
    </div>
  );
}
