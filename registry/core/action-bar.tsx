"use client";

import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cn } from "@/lib/utils";

export type ActionBarProps = React.ComponentProps<"div"> & {
  /** Match the frame the bar sits in: `lg` for popovers, `xl` for cards and dialogs. */
  corner?: "lg" | "xl";
};

/**
 * Joined actions along the bottom edge of a card, dialog or panel. Place it last in the frame. Text goes in a `p`.
 * Where another column lies beside the bar, `[--bar-start:0px]` or `[--bar-end:0px]` makes its corner there square.
 */
export function ActionBar({ corner = "xl", className, ...props }: ActionBarProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 border-t border-border",
        corner === "xl"
          ? "min-h-12 [--bar-corner:calc(var(--radius)+3px)] [--bar-ring:calc(var(--radius)+4px)]"
          : "min-h-11 border-divider [--bar-corner:calc(var(--radius)-1px)] [--bar-ring:var(--radius)]",
        className,
      )}
      {...props}
    />
  );
}

const variants = {
  default: "focus-seam hover:bg-accent active:bg-accent-press",
  quiet: "focus-seam text-muted-foreground hover:bg-accent hover:text-foreground active:bg-accent-press",
  destructive:
    "focus-seam text-destructive hover:bg-[color-mix(in_oklab,var(--destructive)_8%,transparent)] active:bg-[color-mix(in_oklab,var(--destructive)_13%,transparent)]",
  primary:
    "bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground active:bg-primary-press",
};

export type ActionBarButtonProps = Omit<React.ComponentProps<typeof BaseButton>, "className"> & {
  className?: string;
  variant?: keyof typeof variants;
};

export function ActionBarButton({ variant = "default", className, ...props }: ActionBarButtonProps) {
  return (
    <BaseButton
      className={cn(
        "relative flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 border-border px-4 py-1.5 text-center leading-snug font-semibold text-balance transition-[background-color,color] duration-140 select-none after:absolute [:is(a,button,p)~&]:border-s",
        "not-[:is(a,button,p)~*]:rounded-es-[var(--bar-start,var(--bar-corner))] not-[:is(a,button,p)~*]:after:rounded-es-[var(--bar-start,var(--bar-ring))] not-has-[~:is(a,button)]:rounded-ee-[var(--bar-end,var(--bar-corner))] not-has-[~:is(a,button)]:after:rounded-ee-[var(--bar-end,var(--bar-ring))]",
        "data-disabled:pointer-events-none data-disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
