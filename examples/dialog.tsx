import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { Button } from "@/components/elegance/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/elegance/dialog";
import { Field, FieldLabel } from "@/components/elegance/field";
import { Input } from "@/components/elegance/input";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary">Rename project</Button>} />
      <DialogContent>
        <DialogBody className="grid gap-4">
          <div>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Links to this project keep working.</DialogDescription>
          </div>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input defaultValue="Spring catalog" />
          </Field>
        </DialogBody>
        <ActionBar>
          <DialogClose render={<ActionBarButton variant="quiet">Cancel</ActionBarButton>} />
          <DialogClose render={<ActionBarButton variant="primary">Save name</ActionBarButton>} />
        </ActionBar>
      </DialogContent>
    </Dialog>
  );
}

export function LongContent() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary">Read the terms</Button>} />
      <DialogContent closable className="max-w-140">
        <DialogBody className="grid gap-3">
          <DialogTitle>Rental terms</DialogTitle>
          {Array.from({ length: 12 }, (_, index) => (
            <p key={index} className="text-muted-foreground">
              Equipment is returned clean and complete. Late returns are charged by the day at the rate shown on the
              order, up to the replacement value.
            </p>
          ))}
        </DialogBody>
        <ActionBar>
          <DialogClose render={<ActionBarButton>Accept terms</ActionBarButton>} />
        </ActionBar>
      </DialogContent>
    </Dialog>
  );
}
