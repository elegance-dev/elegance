import * as React from "react";
import { cn } from "@/lib/utils";

export type SpinnerProps = React.ComponentProps<"span"> & {
  /** Announced to screen readers. Leave it out when nearby text already says what is loading. */
  label?: string;
};

export function Spinner({ label, className, ...props }: SpinnerProps) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-[color-mix(in_oklab,currentColor_28%,transparent)] border-t-current [animation-duration:0.8s] motion-reduce:[animation-duration:2.4s]",
        className,
      )}
      {...props}
    />
  );
}
