import * as React from "react";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@/lib/utils";

export type SeparatorProps = Omit<BaseSeparator.Props, "className"> & {
  className?: string;
  /** Text shown in the middle of a horizontal line. */
  label?: React.ReactNode;
};

export function Separator({ className, label, orientation = "horizontal", ...props }: SeparatorProps) {
  if (label) {
    return (
      <div className={cn("flex items-center gap-3 text-sm text-muted-foreground", className)}>
        <BaseSeparator className="h-(--dot) flex-1 bg-divider" {...props} />
        {label}
        <span aria-hidden className="h-(--dot) flex-1 bg-divider" />
      </div>
    );
  }
  return (
    <BaseSeparator
      orientation={orientation}
      className={cn(
        "shrink-0 bg-divider data-[orientation=horizontal]:h-(--dot) data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-(--dot) data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
}
