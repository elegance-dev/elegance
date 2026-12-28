"use client";

import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { Input as BaseInput } from "@base-ui/react/input";
import { focusField } from "@/components/elegance/focus-field";
import { cn } from "@/lib/utils";

/** An input with icons, text or buttons inside the same outline. */
export function InputGroup({ className, onMouseDown, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      onMouseDown={(event) => {
        onMouseDown?.(event);
        focusField(event);
      }}
      className={cn(
        "focus-frame relative flex h-10 w-full min-w-0 items-stretch rounded-lg border border-input bg-card text-[0.9375rem] hover:border-muted-foreground",
        "has-[input:disabled]:opacity-45 has-[input[aria-invalid=true]]:border-destructive has-[input[data-invalid]]:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupInput({
  className,
  ...props
}: Omit<React.ComponentProps<typeof BaseInput>, "className"> & { className?: string }) {
  return (
    <BaseInput
      className={cn(
        "w-full min-w-0 flex-1 bg-transparent px-2.75 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

/** An icon or short text without a fill. */
export function InputGroupIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "pointer-events-none flex shrink-0 items-center text-muted-foreground first:ps-2.75 not-has-[~[class]]:pe-2.75 [&+input]:ps-2 [&>svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}

/** Fixed text such as a protocol, a unit or a domain. */
export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center border-divider bg-muted px-3 whitespace-nowrap text-muted-foreground first:rounded-s-[calc(var(--radius)-1px)] first:border-e not-has-[~[class]]:rounded-e-[calc(var(--radius)-1px)] not-has-[~[class]]:border-s",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupButton({
  className,
  ...props
}: Omit<React.ComponentProps<typeof BaseButton>, "className"> & { className?: string }) {
  return (
    <BaseButton
      className={cn(
        "focus-seam relative flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border-divider px-3 font-semibold whitespace-nowrap transition-[background-color] duration-140 select-none hover:bg-accent active:bg-accent-press data-disabled:cursor-not-allowed data-disabled:opacity-45 [&>svg]:size-4",
        "first:rounded-s-[calc(var(--radius)-1px)] first:border-e first:after:rounded-s-lg not-first:border-s not-has-[~[class]]:rounded-e-[calc(var(--radius)-1px)] not-has-[~[class]]:after:rounded-e-lg",
        className,
      )}
      {...props}
    />
  );
}
