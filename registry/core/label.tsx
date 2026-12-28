import * as React from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label className={cn("flex w-fit items-center gap-1.5 text-sm font-semibold select-none", className)} {...props} />
  );
}
