"use client";

import * as React from "react";
import { CaretDown } from "@phosphor-icons/react";
import { Button, type ButtonProps } from "@/components/elegance/button";
import { Menu, MenuContent, MenuTrigger } from "@/components/elegance/menu";
import { cn } from "@/lib/utils";

const seams = {
  primary: "border-s-[color-mix(in_oklab,var(--primary-foreground)_38%,var(--primary))]",
  destructive: "border-s-[color-mix(in_oklab,var(--destructive-foreground)_38%,var(--destructive-fill))]",
  secondary: "-ms-(--dot)",
};

const carets = { sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;

export type SplitButtonProps = Omit<ButtonProps, "variant" | "size"> & {
  /** The rows of the menu, made of the parts of `menu`. */
  menu: React.ReactNode;
  /** Names the button that opens the menu, such as "More ways to send". */
  menuLabel: string;
  variant?: keyof typeof seams;
  size?: keyof typeof carets;
};

/** The main action, joined to a menu of related ones. `className` applies to the pair. */
export function SplitButton({
  menu,
  menuLabel,
  variant = "primary",
  size = "md",
  disabled,
  status,
  className,
  children,
  ...props
}: SplitButtonProps) {
  return (
    <div className={cn("inline-flex max-w-full", className)}>
      <Button
        variant={variant}
        size={size}
        status={status}
        disabled={disabled}
        className="min-w-0 shrink rounded-e-none focus-visible:z-2"
        {...props}
      >
        {children}
      </Button>
      <Menu>
        <MenuTrigger
          disabled={disabled || status === "pending"}
          render={
            <Button
              variant={variant}
              size={carets[size]}
              aria-label={menuLabel}
              className={cn(
                "rounded-s-none focus-visible:z-2 aria-expanded:z-1 aria-expanded:text-foreground",
                size === "md" && "w-9",
                seams[variant],
              )}
            />
          }
        >
          <CaretDown weight="bold" className="size-3.5" />
        </MenuTrigger>
        <MenuContent align="end">{menu}</MenuContent>
      </Menu>
    </div>
  );
}
