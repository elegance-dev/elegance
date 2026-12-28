"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "@/lib/utils";

/** Grows with its content. Set a maximum height with `className`. */
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <BaseField.Control
      render={<textarea {...props} />}
      className={cn(
        "focus-edge scroll-thin relative block field-sizing-content min-h-22 w-full resize-none rounded-lg border border-input bg-card px-2.75 py-2.25 text-[0.9375rem] placeholder:text-muted-foreground hover:border-muted-foreground",
        "disabled:cursor-not-allowed disabled:opacity-45 data-invalid:border-destructive aria-invalid:border-destructive",
        className,
      )}
    />
  );
}
