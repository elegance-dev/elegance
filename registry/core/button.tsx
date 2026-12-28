"use client";

import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { Check } from "@phosphor-icons/react";
import { Spinner } from "@/components/elegance/spinner";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "border-transparent bg-primary text-primary-foreground not-data-disabled:hover:bg-primary-hover not-data-disabled:active:bg-primary-press",
  secondary:
    "border-input bg-card text-foreground not-data-disabled:hover:bg-accent not-data-disabled:active:bg-accent-press",
  ghost:
    "border-transparent bg-transparent text-foreground not-data-disabled:hover:bg-hover not-data-disabled:active:bg-press",
  /** Only the text or the icon changes its tone. For actions in a row below a text. */
  quiet:
    "border-transparent bg-transparent text-muted-foreground transition-colors not-data-disabled:hover:text-foreground aria-expanded:text-foreground",
  destructive:
    "border-transparent bg-destructive-fill text-destructive-foreground not-data-disabled:hover:bg-destructive-hover not-data-disabled:active:bg-destructive-press",
};

const sizes = {
  sm: "h-8 gap-1.5 px-2.5 text-sm",
  md: "h-10 gap-2 px-4 text-[0.9375rem]",
  lg: "h-12 gap-2 px-5 text-base",
  "icon-sm": "size-8",
  icon: "size-10",
  "icon-lg": "size-12",
};

export type ButtonProps = Omit<React.ComponentProps<typeof BaseButton>, "className"> & {
  className?: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** `pending` keeps focus but ignores clicks. The button keeps its width in every status. */
  status?: "idle" | "pending" | "done";
};

export function Button({
  variant = "primary",
  size = "md",
  status = "idle",
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const pending = status === "pending";
  return (
    <BaseButton
      disabled={disabled || pending}
      focusableWhenDisabled={pending}
      aria-busy={pending || undefined}
      data-status={status}
      className={cn(
        "focus-ring relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border font-semibold whitespace-nowrap transition-[background-color] duration-140 select-none [&_svg]:shrink-0",
        "data-disabled:cursor-not-allowed data-disabled:opacity-45 data-[status=pending]:cursor-progress data-[status=pending]:opacity-100",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {status === "idle" ? (
        children
      ) : (
        <>
          <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
          <span className="absolute inset-0 grid place-items-center">
            {pending ? <Spinner /> : <Check weight="bold" className="size-4" aria-hidden />}
          </span>
        </>
      )}
    </BaseButton>
  );
}
