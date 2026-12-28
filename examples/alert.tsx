import * as React from "react";
import { ActionBarButton } from "@/components/elegance/action-bar";
import { Alert } from "@/components/elegance/alert";
import { Link } from "@/components/elegance/link";

export default function AlertDemo() {
  const [closed, setClosed] = React.useState(false);
  return (
    <div className="grid w-full max-w-160 gap-4">
      <Alert
        tone="destructive"
        title="The payment did not go through"
        actions={<ActionBarButton>Use another card</ActionBarButton>}
      >
        Your bank declined the card ending in 4410. Your booking is held until 6 PM today.
      </Alert>
      <Alert tone="warning" title="Room 204 is booked twice on January 16">
        Move one of the two guests before they arrive.
      </Alert>
      {!closed && (
        <Alert tone="success" title="The January invoices are sent" onClose={() => setClosed(true)}>
          All 42 guests got theirs by email.
        </Alert>
      )}
      <Alert>
        Breakfast is served until 11 AM on holidays. <Link href="#hours">See all hours</Link>
      </Alert>
    </div>
  );
}

export function InNarrowColumn() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="w-full max-w-80">
      {open && (
        <Alert
          title="A new version of the form is ready"
          onClose={() => setOpen(false)}
          actions={
            <>
              <ActionBarButton variant="quiet" onClick={() => setOpen(false)}>
                Later
              </ActionBarButton>
              <ActionBarButton onClick={() => setOpen(false)}>Reload</ActionBarButton>
            </>
          }
        >
          Your answers so far are kept.
        </Alert>
      )}
    </div>
  );
}
