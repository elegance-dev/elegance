import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonGroupProps = React.ComponentProps<"div"> & {
  /** Names the group for screen readers. */
  "aria-label": string;
};

/** Joins secondary buttons, menus and inputs into one outline. */
export function ButtonGroup({ className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cn(
        "inline-flex w-fit max-w-full",
        // An open popup puts hidden elements beside its trigger. They do not count as the first or last part.
        "*:relative *:rounded-none [&>:not([data-base-ui-focus-guard],span[aria-owns])~*]:-ms-(--dot)",
        "[&>:nth-child(1_of_:not([data-base-ui-focus-guard],span[aria-owns]))]:rounded-s-lg",
        "[&>:nth-last-child(1_of_:not([data-base-ui-focus-guard],span[aria-owns]))]:rounded-e-lg",
        "*:focus-visible:z-2 *:focus-visible:-outline-offset-2 *:data-popup-open:z-1",
        className,
      )}
      {...props}
    />
  );
}
