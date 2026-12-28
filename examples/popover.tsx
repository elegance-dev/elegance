import { FunnelSimple } from "@phosphor-icons/react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Button } from "@/components/elegance/button";
import { CheckboxField } from "@/components/elegance/checkbox";
import {
  Popover,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/elegance/popover";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="secondary">
            <FunnelSimple className="size-4.5" /> Filter
          </Button>
        }
      />
      <PopoverContent>
        <PopoverBody>
          <PopoverTitle>Show orders that are</PopoverTitle>
          <CheckboxField label="Paid" defaultChecked />
          <CheckboxField label="Waiting for payment" defaultChecked />
          <CheckboxField label="Refunded" />
        </PopoverBody>
        <ActionBar corner="lg">
          <PopoverClose render={<ActionBarButton variant="quiet">Clear</ActionBarButton>} />
          <PopoverClose render={<ActionBarButton>Show 142</ActionBarButton>} />
        </ActionBar>
      </PopoverContent>
    </Popover>
  );
}

export function Detached() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost">What is this?</Button>} />
      <PopoverContent detached>
        <PopoverBody>
          <PopoverTitle>Processing fee</PopoverTitle>
          <p className="text-muted-foreground">
            Charged by the card network. It is refunded when you refund the order.
          </p>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}
