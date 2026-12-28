"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "@phosphor-icons/react";
import { Button } from "@/components/elegance/button";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type WithClass<Props> = Omit<Props, "className"> & { className?: string };

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export function DialogOverlay({ className, ...props }: WithClass<BaseDialog.Backdrop.Props>) {
  return (
    <BaseDialog.Backdrop
      className={cn(
        "fixed inset-0 z-40 bg-overlay transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export type DialogContentProps = WithClass<BaseDialog.Popup.Props> & {
  /** Adds a close button in the corner. */
  closable?: boolean;
  /** Names that button. */
  closeLabel?: string;
};

/** Compose with `DialogBody` and, last, an `ActionBar`. Long bodies scroll and the bar stays in view. */
export function DialogContent({
  className,
  children,
  closable = false,
  closeLabel: ownCloseLabel,
  ...props
}: DialogContentProps) {
  const closeLabel = useText("Close", ownCloseLabel);
  return (
    <BaseDialog.Portal>
      <DialogOverlay />
      <BaseDialog.Viewport className="fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center p-4">
        <BaseDialog.Popup
          className={cn(
            "frame relative flex max-h-full w-full max-w-105 flex-col rounded-xl border border-transparent bg-popover bg-clip-padding text-popover-foreground shadow-panel outline-none dark:border-input",
            "transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          {children}
          {closable && (
            <BaseDialog.Close
              render={
                <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute end-3 top-3">
                  <X weight="bold" className="size-4" />
                </Button>
              }
            />
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

export function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("scroll-thin min-h-0 overflow-y-auto p-5.5", className)} {...props} />;
}

export function DialogTitle({ className, ...props }: WithClass<BaseDialog.Title.Props>) {
  return (
    <BaseDialog.Title className={cn("pe-6 text-lg leading-snug font-semibold text-balance", className)} {...props} />
  );
}

export function DialogDescription({ className, ...props }: WithClass<BaseDialog.Description.Props>) {
  return <BaseDialog.Description className={cn("mt-1.5 text-muted-foreground", className)} {...props} />;
}
