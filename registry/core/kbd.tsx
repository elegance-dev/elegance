import * as React from "react";
import { cn } from "@/lib/utils";

/** One key. Wrap several in `KbdGroup`. */
export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-grid h-5.25 min-w-5.25 place-items-center rounded-[5px] border border-border bg-muted px-1.25 font-sans text-xs leading-none font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("inline-flex items-center gap-0.75", className)} {...props} />;
}
