import * as React from "react";
import { DotsThree } from "@phosphor-icons/react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogError,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/elegance/alert-dialog";
import { Avatar } from "@/components/elegance/avatar";
import { Button } from "@/components/elegance/button";
import { Card } from "@/components/elegance/card";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/elegance/menu";

const cancelBooking = () => new Promise((resolve) => setTimeout(resolve, 1200));

export default function AlertDialogDemo() {
  const [canceled, setCanceled] = React.useState(false);
  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="secondary" disabled={canceled}>
            {canceled ? "Booking canceled" : "Cancel booking"}
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogBody>
          <AlertDialogTitle>Cancel your stay at Fern House?</AlertDialogTitle>
          <AlertDialogDescription>
            Both rooms for January 14 to 17 are released. The deposit of $120 is not refunded.
          </AlertDialogDescription>
        </AlertDialogBody>
        <ActionBar>
          <AlertDialogClose render={<ActionBarButton variant="quiet">Keep booking</ActionBarButton>} />
          <AlertDialogAction variant="destructive" onAction={() => cancelBooking().then(() => setCanceled(true))}>
            Cancel booking
          </AlertDialogAction>
        </ActionBar>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const sendInvoices = () => new Promise((_, reject) => setTimeout(reject, 900));

export function WithError() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button>Send 48 invoices</Button>} />
      <AlertDialogContent>
        <AlertDialogBody className="grid gap-3">
          <div>
            <AlertDialogTitle>Send 48 invoices now?</AlertDialogTitle>
            <AlertDialogDescription>
              Parents get an email with the spring term fees. A sent invoice cannot be changed.
            </AlertDialogDescription>
          </div>
          <AlertDialogError>No invoice was sent. Check your connection and try again.</AlertDialogError>
        </AlertDialogBody>
        <ActionBar>
          <AlertDialogClose render={<ActionBarButton variant="quiet">Not yet</ActionBarButton>} />
          <AlertDialogAction onAction={sendInvoices}>Send invoices</AlertDialogAction>
        </ActionBar>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function FromMenu() {
  const [asking, setAsking] = React.useState(false);
  return (
    <Card className="w-full max-w-90 flex-row items-center gap-3 py-2.5 ps-4 pe-2.5">
      <Avatar name="Kwame Boateng" src="/demo/person-2.svg" decorative />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">Kwame Boateng</p>
        <p className="truncate text-sm text-muted-foreground">Physical therapist</p>
      </div>
      <Menu>
        <MenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="Actions for Kwame Boateng">
              <DotsThree weight="bold" className="size-5" />
            </Button>
          }
        />
        <MenuContent align="end">
          <MenuItem>Change role</MenuItem>
          <MenuItem>Send message</MenuItem>
          <MenuSeparator />
          <MenuItem variant="destructive" onClick={() => setAsking(true)}>
            Remove from clinic
          </MenuItem>
        </MenuContent>
      </Menu>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogBody>
            <AlertDialogTitle>Remove Kwame Boateng from the clinic?</AlertDialogTitle>
            <AlertDialogDescription>
              He loses access right away. His 6 upcoming appointments stay in the calendar without a therapist.
            </AlertDialogDescription>
          </AlertDialogBody>
          <ActionBar>
            <AlertDialogClose render={<ActionBarButton variant="quiet">Keep Kwame</ActionBarButton>} />
            <AlertDialogAction variant="destructive">Remove Kwame</AlertDialogAction>
          </ActionBar>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
