"use client";

import * as React from "react";
import { WarningCircle } from "@phosphor-icons/react";
import { ActionBarButton, type ActionBarButtonProps } from "@/components/elegance/action-bar";
import { Spinner } from "@/components/elegance/spinner";
import { cn } from "@/lib/utils";

type Details = { reason: string; cancel: () => void };
type Actions = { close: () => void; unmount: () => void };

/**
 * Runs an action that may return a promise inside a dialog or popover. Spread `rootProps` on its root.
 * The panel stays open while the action runs, closes when it succeeds and stays when it fails.
 */
export function usePendingAction<D extends Details>(
  onOpenChange?: (open: boolean, details: D) => void,
  onOpenChangeComplete?: (open: boolean) => void,
) {
  const actionsRef = React.useRef<Actions>(null);
  const [status, setStatus] = React.useState<"idle" | "pending" | "failed">("idle");
  return {
    pending: status === "pending",
    failed: status === "failed",
    run: async (action: () => unknown) => {
      const result = action();
      if (result instanceof Promise) {
        setStatus("pending");
        try {
          await result;
        } catch {
          setStatus("failed");
          return;
        }
      }
      if (actionsRef.current) actionsRef.current.close();
      else setStatus("idle");
    },
    rootProps: {
      actionsRef,
      onOpenChange: (open: boolean, details: D) => {
        if (!open && status === "pending" && details.reason !== "imperative-action") details.cancel();
        else onOpenChange?.(open, details);
      },
      onOpenChangeComplete: (open: boolean) => {
        if (!open) setStatus("idle");
        onOpenChangeComplete?.(open);
      },
    },
  };
}

/** An action bar button that keeps its width and focus while its action runs. */
export function PendingButton({
  pending,
  disabled,
  className,
  children,
  ...props
}: ActionBarButtonProps & { pending: boolean }) {
  return (
    <ActionBarButton
      disabled={disabled || pending}
      focusableWhenDisabled={pending}
      aria-busy={pending || undefined}
      className={cn(pending && "data-disabled:opacity-100", className)}
      {...props}
    >
      <span className={cn("inline-flex min-w-0 items-center gap-[inherit]", pending && "opacity-0")}>{children}</span>
      {pending && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner />
        </span>
      )}
    </ActionBarButton>
  );
}

export function ActionError({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      role="alert"
      className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 text-sm text-destructive", className)}
      {...props}
    >
      <WarningCircle className="mt-0.5 size-4" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
