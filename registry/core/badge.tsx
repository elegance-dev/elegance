import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "[--tone:var(--muted-foreground)]",
  primary: "[--tone:var(--link)]",
  success: "[--tone:var(--success)]",
  warning: "[--tone:var(--warning)]",
  destructive: "[--tone:var(--destructive)]",
};

const variants = {
  outline: "h-6 rounded-[5px] border border-border bg-muted px-1.75 text-[0.8125rem] font-medium",
  tint: "h-6 rounded-[5px] bg-[color-mix(in_oklab,var(--tone)_11%,var(--card))] px-1.75 text-[0.8125rem] font-semibold text-(--tone)",
  solid:
    "h-5 min-w-5 justify-center rounded-[5px] bg-primary px-1.25 text-xs font-semibold text-primary-foreground tabular-nums",
  plain: "",
};

export type BadgeProps = React.ComponentProps<"span"> & {
  tone?: keyof typeof tones;
  variant?: keyof typeof variants;
  /** Adds a dot in the tone's color. The text keeps the normal color. */
  dot?: boolean;
};

/** `plain` with `dot` suits status columns. `solid` suits counts. */
export function Badge({
  tone = "neutral",
  variant = "outline",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap [&>svg]:size-3.5",
        tones[tone],
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot && <span aria-hidden className="size-1.75 shrink-0 rounded-full bg-(--tone)" />}
      {children}
    </span>
  );
}
