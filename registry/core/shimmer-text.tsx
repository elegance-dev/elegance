import * as React from "react";
import { cn } from "@/lib/utils";

export type ShimmerTextProps = React.ComponentProps<"span"> & {
  /** Set to false when the work is done. The text then has its normal color. */
  running?: boolean;
};

/** A light that passes over a short text while something runs. Stays still with reduced motion. */
export function ShimmerText({ running = true, className, children, ...props }: ShimmerTextProps) {
  return (
    <span
      className={cn(
        running &&
          "animate-[shimmer-text_2.2s_linear_infinite] bg-[linear-gradient(100deg,var(--muted-foreground)_42%,var(--foreground)_50%,var(--muted-foreground)_58%)] bg-size-[300%_100%] bg-clip-text text-transparent motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-muted-foreground rtl:[animation-direction:reverse] forced-colors:bg-none forced-colors:text-[CanvasText]",
        className,
      )}
      {...props}
    >
      <style href="elegance-shimmer-text" precedence="default">
        {"@keyframes shimmer-text { from { background-position: 100% 0 } to { background-position: 0% 0 } }"}
      </style>
      {children}
    </span>
  );
}
