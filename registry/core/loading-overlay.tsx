"use client";

import * as React from "react";
import { ActionBarButton } from "@/components/elegance/action-bar";
import { Dialog, DialogContent } from "@/components/elegance/dialog";
import { Spinner } from "@/components/elegance/spinner";
import { useText } from "@/components/elegance/translation";
import { cn } from "@/lib/utils";

type NoteProps = {
  /** What is happening, such as "Updating prices". */
  label: string;
  /** A second line, such as "12 of 48 products". */
  detail?: React.ReactNode;
  /** Adds a cancel button. */
  onCancel?: () => void;
  cancelLabel?: string;
};

function Note({ label, detail, onCancel, cancelLabel: ownCancelLabel }: NoteProps) {
  const cancelLabel = useText("Cancel", ownCancelLabel);
  return (
    <>
      <div className="flex min-w-0 items-start gap-2.5 px-4 py-2.5">
        <Spinner className="mt-0.75" />
        <div className="min-w-0">
          <p className="font-medium">{label}</p>
          {detail && <p className="text-sm text-muted-foreground tabular-nums">{detail}</p>}
        </div>
      </div>
      {onCancel && (
        <ActionBarButton
          variant="quiet"
          onClick={onCancel}
          className="flex-none border-divider last:rounded-e-[calc(var(--radius)-1px)] last:after:rounded-e-lg"
        >
          {cancelLabel}
        </ActionBarButton>
      )}
    </>
  );
}

const frame =
  "flex max-w-full items-stretch rounded-lg border border-border bg-popover text-popover-foreground shadow-panel";

export type LoadingOverlayProps = React.ComponentProps<"div"> & NoteProps & { active: boolean };

/** Wrap a panel with it. While `active`, the panel fades back and cannot be used. Short waits show nothing. */
export function LoadingOverlay({
  active,
  label,
  detail,
  onCancel,
  cancelLabel,
  className,
  children,
  ...props
}: LoadingOverlayProps) {
  const lastFocus = React.useRef<HTMLElement>(null);
  const content = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const current = document.activeElement;
    const inside = current instanceof HTMLElement && content.current?.contains(current);
    if (active) lastFocus.current = inside ? current : null;
    else if (current === document.body) lastFocus.current?.focus({ preventScroll: true });
  }, [active]);

  return (
    <div className={cn("relative min-w-0", className)} {...props}>
      <div
        ref={content}
        inert={active}
        aria-busy={active || undefined}
        className={cn(
          "transition-opacity duration-150 motion-reduce:transition-none",
          active && "opacity-45 delay-250",
        )}
      >
        {children}
      </div>
      <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center p-4">
        {active && (
          <div
            className={cn(
              frame,
              "pointer-events-auto transition-opacity delay-250 duration-150 motion-reduce:transition-none starting:opacity-0",
            )}
          >
            <Note label={label} detail={detail} onCancel={onCancel} cancelLabel={cancelLabel} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Covers the whole page. Use it only when nothing else can be done meanwhile. */
export function PageLoadingOverlay({ active, ...note }: NoteProps & { active: boolean }) {
  return (
    <Dialog open={active} disablePointerDismissal>
      <DialogContent aria-label={note.label} className={cn(frame, "w-fit flex-row")}>
        <Note {...note} />
      </DialogContent>
    </Dialog>
  );
}
