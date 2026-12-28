"use client";

import * as React from "react";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import type { ActionBarButtonProps } from "@/components/elegance/action-bar";
import {
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
  type DialogContentProps,
} from "@/components/elegance/dialog";
import { ActionError, PendingButton, usePendingAction } from "@/components/elegance/pending-action";

type AlertDialogState = Pick<ReturnType<typeof usePendingAction>, "pending" | "failed" | "run">;

const AlertDialogContext = React.createContext<AlertDialogState>({
  pending: false,
  failed: false,
  run: async () => undefined,
});

/** Asks before something that matters. A press outside does not close it. Escape does, unless the action is running. */
export function AlertDialog<Payload>({
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: Omit<BaseAlertDialog.Root.Props<Payload>, "actionsRef">) {
  const { rootProps, ...state } = usePendingAction(onOpenChange, onOpenChangeComplete);
  return (
    <AlertDialogContext value={state}>
      <BaseAlertDialog.Root {...props} {...rootProps} />
    </AlertDialogContext>
  );
}

export const AlertDialogTrigger = BaseAlertDialog.Trigger;
export const AlertDialogBody = DialogBody;
export const AlertDialogTitle = DialogTitle;
export const AlertDialogDescription = DialogDescription;

/** Compose with `AlertDialogBody` and, last, an `ActionBar` that starts with the safe choice, which gets focus. */
export function AlertDialogContent(props: Omit<DialogContentProps, "closable">) {
  return <DialogContent {...props} />;
}

export function AlertDialogClose(props: BaseAlertDialog.Close.Props) {
  const { pending } = React.useContext(AlertDialogContext);
  return <BaseAlertDialog.Close disabled={pending} {...props} />;
}

export type AlertDialogActionProps = ActionBarButtonProps & {
  /** Runs on press. The dialog closes when it returns. A promise keeps it open until it resolves. */
  onAction?: () => unknown;
};

/** The button that goes ahead. Place it in the `ActionBar`. */
export function AlertDialogAction({ onAction, variant = "primary", ...props }: AlertDialogActionProps) {
  const { pending, run } = React.useContext(AlertDialogContext);
  return <PendingButton variant={variant} pending={pending} onClick={() => run(() => onAction?.())} {...props} />;
}

/** Shown in the body after the action's promise is rejected. Say what did not happen and what to do. */
export function AlertDialogError(props: React.ComponentProps<"p">) {
  const { failed } = React.useContext(AlertDialogContext);
  return failed && <ActionError {...props} />;
}
