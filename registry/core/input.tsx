"use client";

import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

export type InputProps = Omit<React.ComponentProps<typeof BaseInput>, "className" | "size"> & {
  className?: string;
  size?: "sm" | "md";
};

export function Input({ className, size = "md", ...props }: InputProps) {
  return (
    <BaseInput
      className={cn(
        "focus-edge relative w-full min-w-0 rounded-lg border border-input bg-card px-2.75 text-foreground placeholder:text-muted-foreground hover:border-muted-foreground",
        "disabled:cursor-not-allowed disabled:opacity-45 data-invalid:border-destructive aria-invalid:border-destructive",
        size === "sm" ? "h-8 text-sm" : "h-10 text-[0.9375rem]",
        className,
      )}
      {...props}
    />
  );
}
