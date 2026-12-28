"use client";

import * as React from "react";
import { ActionBar, ActionBarButton } from "@/components/elegance/action-bar";
import { ActionError, PendingButton, usePendingAction } from "@/components/elegance/pending-action";
import {
  Popover,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from "@/components/elegance/popover";
import { useText } from "@/components/elegance/translation";

export type ConfirmPopoverProps = Pick<PopoverContentProps, "align" | "side" | "cell" | "className"> & {
  /** The button that asks the question. One in an `ActionBar` also needs `cell`. */
  children: React.ReactElement;
  title: string;
  description?: React.ReactNode;
  /** Names the action, such as "Remove file". */
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  /** The panel closes when it returns. A promise keeps it open until it resolves. */
  onConfirm: () => unknown;
  /** Shown when the promise is rejected. */
  errorText?: string;
};

/** A short question that grows out of the button that caused it. Use `AlertDialog` when more is at stake. */
export function ConfirmPopover({
  children,
  title,
  description,
  confirmLabel,
  cancelLabel: ownCancelLabel,
  destructive = false,
  onConfirm,
  errorText: ownErrorText,
  ...props
}: ConfirmPopoverProps) {
  const cancelLabel = useText("Cancel", ownCancelLabel);
  const errorText = useText("Nothing was changed. Check your connection and try again.", ownErrorText);
  const { pending, failed, run, rootProps } = usePendingAction();
  return (
    <Popover {...rootProps}>
      <PopoverTrigger render={children} />
      <PopoverContent {...props}>
        <PopoverBody className="gap-1">
          <PopoverTitle className="text-balance">{title}</PopoverTitle>
          {description && <PopoverDescription className="text-sm">{description}</PopoverDescription>}
          {failed && <ActionError className="mt-1.5">{errorText}</ActionError>}
        </PopoverBody>
        <ActionBar corner="lg">
          <PopoverClose disabled={pending} render={<ActionBarButton variant="quiet">{cancelLabel}</ActionBarButton>} />
          <PendingButton
            variant={destructive ? "destructive" : "default"}
            pending={pending}
            onClick={() => run(onConfirm)}
          >
            {confirmLabel}
          </PendingButton>
        </ActionBar>
      </PopoverContent>
    </Popover>
  );
}
